/**
 * 后台管理页（`/admin`）的客户端逻辑。
 *
 * 三件事，按发生顺序：**确认会话 → 拉概览 → 拉评论列表**。
 *
 * 几条刻意的做法：
 * 1. **所有用户内容都用 `textContent` 写进 DOM**，绝不拼 `innerHTML`。后台展示的是
 *    任意访客提交的评论原文 —— 这是全站唯一一处把"别人写的字"放进特权页面的地方，
 *    一旦用 innerHTML 就是自己给自己开了一个存储型 XSS（而且是在管理员会话里执行）。
 * 2. **任何接口回 401 都立刻退回登录界面**：后台会话 12 小时固定过期，服务端在
 *    `/api/admin/*` 上统一判，前端不该自己算过期时间。
 * 3. **成功动作后重新拉一遍概览与列表**，而不是就地改 DOM：Delete会改变分页总数，
 *    就地改等于把这个副作用再写一遍（写漏了就是界面与库不一致）。
 *
 * ⚠️ 这里传的路径都相对 `/api/admin`：前缀在 `call()` 里拼一次，与 `comments.ts` 同构。
 */

interface AdminAvatar {
  initial: string;
  hue: number;
  url: string | null;
}

interface AdminComment {
  id: number;
  tool: string;
  parentId: number | null;
  parent: { deleted: true } | { author: string; content: string } | null;
  userId: number;
  author: string;
  avatar: AdminAvatar;
  content: string;
  status: string;
  ip: string | null;
  country: string | null;
  city: string | null;
  location: string;
  createdAt: string;
}

interface AdminPageInfo {
  page: number;
  pageSize: number;
  total: number;
  pages: number;
  hasPrev: boolean;
  hasNext: boolean;
}

interface QueuePayload {
  tool: string | null;
  search: string;
  page: AdminPageInfo;
  items: AdminComment[];
}

interface OverviewPayload {
  comments: {
    total: number;
    byStatus: Record<string, number>;
    today: number;
    recentDays: number;
    recent: number;
  };
  users: number;
  topTools: { tool: string; total: number }[];
  generatedAt: string;
}

interface ApiFailure {
  code: string;
  message?: string;
  attemptsLeft?: number;
  /** 通知接口的上游失败原因：timeout / network / http */
  reason?: string;
  /** 上游 HTTP 状态码（reason === 'http' 时有值） */
  status?: number | null;
}

type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiFailure };

/**
 * 历史状态文案。新评论恒为 approved；pending / rejected 只可能出现在审核下线前的旧行里，
 * 后台仍如实显示，方便管理员识别并清理它们。
 */
const STATUS_TEXT: Record<string, string> = {
  pending: 'Legacy pending',
  approved: 'Published',
  rejected: 'Legacy rejected'
};

/** Signed out/已过期时统一退回登录。文案共用一处，避免每个调用点各写一句。 */
const SESSION_EXPIRED = 'Session expired. Sign in again.';

const formatTime = (iso: string): string => {
  const time = Date.parse(iso);
  if (!Number.isFinite(time)) return iso;
  const date = new Date(time);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const formatNumber = (value: number): string => value.toLocaleString('zh-CN');

const init = (root: HTMLElement): void => {
  const state = root.querySelector<HTMLElement>('[data-admin-state]');
  const logoutButton = root.querySelector<HTMLButtonElement>('[data-admin-logout]');
  const credForm = root.querySelector<HTMLFormElement>('[data-admin-cred-form]');
  const credState = root.querySelector<HTMLElement>('[data-admin-cred-state]');
  const credNote = root.querySelector<HTMLElement>('[data-admin-cred-note]');
  const credSubmit = root.querySelector<HTMLButtonElement>('[data-admin-cred-submit]');
  const loginPanel = root.querySelector<HTMLElement>('[data-admin-login]');
  const loginForm = root.querySelector<HTMLFormElement>('[data-admin-form]');
  const loginSubmit = root.querySelector<HTMLButtonElement>('[data-admin-submit]');
  const note = root.querySelector<HTMLElement>('[data-admin-note]');
  const consoleSection = root.querySelector<HTMLElement>('[data-admin-console]');
  const statsList = root.querySelector<HTMLElement>('[data-admin-stats]');
  const filters = root.querySelector<HTMLFormElement>('[data-admin-filters]');
  const toolInput = root.querySelector<HTMLInputElement>('#adm-tool');
  const searchInput = root.querySelector<HTMLInputElement>('#adm-q');
  const resetButton = root.querySelector<HTMLButtonElement>('[data-admin-reset]');
  const statusLine = root.querySelector<HTMLElement>('[data-admin-status]');
  const list = root.querySelector<HTMLElement>('[data-admin-list]');
  const empty = root.querySelector<HTMLElement>('[data-admin-empty]');
  const pager = root.querySelector<HTMLElement>('[data-admin-pager]');
  const pageInfo = root.querySelector<HTMLElement>('[data-admin-pageinfo]');
  const prevButton = root.querySelector<HTMLButtonElement>('[data-admin-prev]');
  const nextButton = root.querySelector<HTMLButtonElement>('[data-admin-next]');
  const sensitiveSummary = root.querySelector<HTMLElement>('[data-sensitive-summary]');
  const sensitiveFile = root.querySelector<HTMLInputElement>('[data-sensitive-file]');
  const sensitiveUpload = root.querySelector<HTMLButtonElement>('[data-sensitive-upload]');
  const sensitiveNote = root.querySelector<HTMLElement>('[data-sensitive-note]');
  const sensitiveClear = root.querySelector<HTMLButtonElement>('[data-sensitive-clear]');
  /** 设置弹窗（敏感词 / 账号口令），原生 <dialog>。 */
  const adminDialogs = [...root.querySelectorAll<HTMLDialogElement>('[data-admin-dialog]')];

  if (!state || !logoutButton || !loginPanel || !loginForm || !loginSubmit || !note) return;
  if (!consoleSection || !statsList || !filters || !toolInput || !searchInput || !statusLine || !list || !empty) return;
  if (!pager || !pageInfo || !prevButton || !nextButton) return;
  const resetBtn = resetButton;

  /** 当前视图状态：页签、过滤、页码、最近一次概览（页签上的数字来自它）。 */
  const view = {
    tool: '',
    search: '',
    page: 1,
    pageSize: 20,
    overview: null as OverviewPayload | null,
    busy: false
  };

  const setNote = (message: string, tone: 'info' | 'error' | 'warn' = 'info'): void => {
    note.textContent = message;
    note.hidden = message === '';
    if (message === '') note.removeAttribute('data-tone');
    else note.setAttribute('data-tone', tone);
  };

  const setStatus = (message: string): void => {
    statusLine.textContent = message;
  };

  const call = async <T>(path: string, init_: RequestInit = {}): Promise<ApiResult<T>> => {
    try {
      const response = await fetch(`/api/admin${path}`, {
        credentials: 'same-origin',
        ...init_,
        headers: { accept: 'application/json', ...(init_.headers ?? {}) }
      });
      const payload = (await response.json()) as ApiResult<T>;
      return payload;
    } catch {
      return { ok: false, error: { code: 'network', message: 'Network error. Try again.' } };
    }
  };

  /* ---------------------------------------------------------------- 视图切换 */

  /**
   * 两种形态由根节点的 `data-view` 表达，样式按它切换布局（登录态整屏居中那张卡片）。
   * 用显式属性而不是让 CSS 去猜「哪个兄弟没 hidden」—— 后者要写 `:has()` 才判断得了，
   * 而且登录态还涉及容器级的 grid 排布，交给一个明确的开关变量更稳。
   */
  const showLogin = (message = ''): void => {
    // 会话过期时弹窗不能留在登录页上方：先关掉，再切视图
    for (const dialog of adminDialogs) if (dialog.open) dialog.close();
    document.body.style.overflow = '';
    root.dataset.view = 'login';
    loginPanel.hidden = false;
    consoleSection.hidden = true;
    logoutButton.hidden = true;
    state.textContent = 'Signed out';
    state.dataset.state = 'out';
    setNote(message);
  };

  const showConsole = (): void => {
    root.dataset.view = 'console';
    loginPanel.hidden = true;
    consoleSection.hidden = false;
    logoutButton.hidden = false;
    state.textContent = 'Signed in';
    state.dataset.state = 'in';
    setNote('');
  };

  /** 接口回 401 的统一处理：退回登录界面并说明原因。 */
  const handleUnauthorized = (failure: ApiFailure): void => {
    if (failure.code === 'admin-unauthorized') showLogin(SESSION_EXPIRED);
    else setStatus(failure.message ?? 'Action failed. Try again.');
  };

  /* ------------------------------------------------------------------- 概览 */

  const statCard = (label: string, value: string, extra = '', tone = ''): HTMLElement => {
    const wrapper = document.createElement('div');
    wrapper.className = 'adm-stat';
    if (tone !== '') wrapper.setAttribute('data-tone', tone);
    const term = document.createElement('dt');
    term.textContent = label;
    const detail = document.createElement('dd');
    detail.textContent = value;
    if (extra !== '') {
      const small = document.createElement('small');
      small.textContent = extra;
      detail.append(small);
    }
    wrapper.append(term, detail);
    return wrapper;
  };

  const renderOverview = (overview: OverviewPayload): void => {
    view.overview = overview;
    const { comments, users } = overview;
    statsList.replaceChildren(
      statCard('Total comments', formatNumber(comments.total), `Today +${formatNumber(comments.today)}`),
      statCard('Last 7 days', formatNumber(comments.recent), `Average ${(comments.recent / comments.recentDays).toFixed(1)} / day`),
      statCard('Registered users', formatNumber(users), 'GitHub sign-ins')
    );
  };

  /* ------------------------------------------------------------------- 队列 */

  const avatarNode = (item: AdminComment): HTMLElement => {
    const span = document.createElement('span');
    span.textContent = item.avatar.initial;
    span.style.color = `hsl(${item.avatar.hue} 58% 52%)`;
    span.style.fontWeight = '700';
    return span;
  };

  const actionButton = (label: string, handler: () => Promise<void>, extraClass = ''): HTMLButtonElement => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `adm-btn${extraClass}`;
    button.textContent = label;
    button.addEventListener('click', () => {
      if (view.busy) return;
      void handler();
    });
    return button;
  };

  const renderItem = (item: AdminComment): HTMLLIElement => {
    const li = document.createElement('li');
    li.className = 'adm-item';
    li.dataset.id = String(item.id);

    const head = document.createElement('div');
    head.className = 'adm-item-head';

    const badge = document.createElement('span');
    badge.className = 'adm-badge';
    badge.dataset.status = item.status;
    badge.textContent = STATUS_TEXT[item.status] ?? item.status;

    const author = document.createElement('span');
    author.className = 'adm-item-author';
    author.append(avatarNode(item), document.createTextNode(` ${item.author}`));

    const meta = document.createElement('span');
    meta.textContent = `#${item.id} · ${item.tool} · ${formatTime(item.createdAt)}`;

    const place = document.createElement('span');
    place.textContent = item.location === '' ? 'Unknown location' : item.location;

    const ip = document.createElement('span');
    ip.textContent = item.ip ? `IP ${item.ip}` : 'Unknown IP';

    head.append(badge, author, meta, place, ip);
    li.append(head);

    const body = document.createElement('p');
    body.className = 'adm-item-body';
    body.textContent = item.content;
    li.append(body);

    if (item.parent) {
      const quote = document.createElement('p');
      quote.className = 'adm-quote';
      quote.textContent =
        'deleted' in item.parent ? 'Parent comment deleted' : `Reply to ${item.parent.author}: ${item.parent.content}`;
      li.append(quote);
    }

    /*
     * 唯一的动作是Delete，且用**两次点击**确认，不用 window.confirm。
     *
     * 原生 confirm 无法定制样式，与后台的视觉语言割裂；两次点击确认在无框架页面里
     * 同样安全（第一次点击只改文案、不碰数据），还省掉一个模态层的焦点管理。
     * 物理Delete没有回收站，文案必须把「连回复一起删」说清楚。
     */
    const actions = document.createElement('div');
    actions.className = 'adm-actions adm-item-actions';
    let armed = false;
    let disarmTimer: number | null = null;
    const deleteButton = actionButton(
      'Delete',
      async () => {
        if (!armed) {
          armed = true;
          deleteButton.textContent = 'Click again to confirm deletion';
          deleteButton.dataset.armed = 'true';
          disarmTimer = window.setTimeout(() => {
            armed = false;
            deleteButton.textContent = 'Delete';
            deleteButton.removeAttribute('data-armed');
            disarmTimer = null;
          }, 4000);
          setStatus(`Permanently delete #${item.id} and all replies? Click again to confirm.`);
          return;
        }
        if (disarmTimer !== null) window.clearTimeout(disarmTimer);
        await act(item);
      },
      ' adm-btn--danger'
    );
    actions.append(deleteButton);
    li.append(actions);
    return li;
  };

  const renderPager = (info: AdminPageInfo): void => {
    pager.hidden = info.pages <= 1;
    // 只报「第几页」：总条数由左边那行状态负责，两处都写等于同一句话说两遍
    pageInfo.textContent = `Page ${info.page} / ${info.pages}`;
    prevButton.disabled = !info.hasPrev;
    nextButton.disabled = !info.hasNext;
  };

  const refreshQueue = async (): Promise<void> => {
    setStatus('Loading…');
    const query = new URLSearchParams({
      status: 'all',
      page: String(view.page),
      pageSize: String(view.pageSize)
    });
    if (view.tool !== '') query.set('tool', view.tool);
    if (view.search !== '') query.set('q', view.search);

    const result = await call<QueuePayload>(`/comments?${query.toString()}`);
    if (!result.ok) {
      handleUnauthorized(result.error);
      setStatus(result.error.message ?? 'Could not load.');
      return;
    }

    list.replaceChildren(...result.data.items.map(renderItem));
    empty.hidden = result.data.items.length > 0;
    renderPager(result.data.page);
    setStatus(
      result.data.items.length === 0
        ? ''
        : `${formatNumber(result.data.page.total)} total; ${result.data.items.length} on this page.`
    );
  };

  const refreshOverview = async (): Promise<void> => {
    const result = await call<OverviewPayload>('/overview');
    if (!result.ok) {
      handleUnauthorized(result.error);
      return;
    }
    renderOverview(result.data);
  };

  /** Delete一条评论（物理Delete整楼）。成功后概览与列表一起刷新（总数与分页都会变）。 */
  const act = async (item: AdminComment): Promise<void> => {
    view.busy = true;
    setStatus(`Deleting #${item.id}…`);

    const result = await call<{ changed: boolean }>(`/comments/${item.id}`, { method: 'DELETE' });

    view.busy = false;
    if (!result.ok) {
      handleUnauthorized(result.error);
      setStatus(result.error.message ?? 'Action failed.');
      return;
    }

    await refreshOverview();
    await refreshQueue();
    setStatus(`#${item.id} permanently deleted.`);
  };

  /* ----------------------------------------------------------------- 敏感词 */

  interface SensitiveStatsPayload {
    total: number;
    categories: Array<{ category: string; count: number }>;
    /** 服务端渲染好的摘要（含分类分布），前端只负责写进 DOM，不自己拼文案 */
    summary?: string;
  }

  const setSensitiveNote = (message: string, tone: 'info' | 'error' | 'warn' = 'info'): void => {
    if (!sensitiveNote) return;
    sensitiveNote.textContent = message;
    sensitiveNote.hidden = message === '';
    if (message === '') sensitiveNote.removeAttribute('data-tone');
    else sensitiveNote.setAttribute('data-tone', tone);
  };

  const renderSensitiveSummary = (data: SensitiveStatsPayload): void => {
    if (!sensitiveSummary) return;
    sensitiveSummary.textContent = data.summary ?? `${data.total} blocked terms.`;
  };

  const refreshSensitiveWords = async (): Promise<void> => {
    if (!sensitiveSummary) return;
    const result = await call<SensitiveStatsPayload>('/sensitive-words');
    if (!result.ok) {
      handleUnauthorized(result.error);
      return;
    }
    renderSensitiveSummary(result.data);
  };

  /** 选中文件即上传覆盖：没有「预览 → 确认」这一步，词表内容本来也不给人看。 */
  const uploadSensitiveWords = async (file: File): Promise<void> => {
    if (!/\.txt$/i.test(file.name)) {
      setSensitiveNote('Only .txt files are supported.', 'error');
      return;
    }
    if (sensitiveUpload) sensitiveUpload.disabled = true;
    setSensitiveNote('Uploading…');
    const text = await file.text().catch(() => null);
    if (text === null) {
      if (sensitiveUpload) sensitiveUpload.disabled = false;
      setSensitiveNote('Cannot read file. Use UTF-8 text.', 'error');
      return;
    }
    const result = await call<{ total: number; skipped: number; truncated: number; summary?: string }>(
      '/sensitive-words',
      {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text })
      }
    );
    if (sensitiveUpload) sensitiveUpload.disabled = false;
    if (sensitiveFile) sensitiveFile.value = '';
    if (!result.ok) {
      handleUnauthorized(result.error);
      setSensitiveNote(result.error.message ?? 'Upload failed. Try again.', 'error');
      return;
    }
    const extra = result.data.truncated > 0 ? `; ${result.data.truncated} terms exceeded the limit` : '';
    setSensitiveNote(`List replaced: ${result.data.total} terms${extra}`);
    renderSensitiveSummary({ total: result.data.total, categories: [], summary: result.data.summary });
  };

  const clearSensitiveWords = async (): Promise<void> => {
    if (!sensitiveClear) return;
    sensitiveClear.disabled = true;
    setSensitiveNote('Clearing…');
    const result = await call<SensitiveStatsPayload>('/sensitive-words', { method: 'DELETE' });
    sensitiveClear.disabled = false;
    if (!result.ok) {
      handleUnauthorized(result.error);
      setSensitiveNote(result.error.message ?? 'Could not clear list.', 'error');
      return;
    }
    renderSensitiveSummary(result.data);
    setSensitiveNote('List cleared');
  };

  sensitiveUpload?.addEventListener('click', () => sensitiveFile?.click());
  sensitiveFile?.addEventListener('change', () => {
    const file = sensitiveFile.files?.[0];
    if (file) void uploadSensitiveWords(file);
  });

  // 清空是不可逆操作，同样用两次点击确认（不用 window.confirm，保持视觉一致）。
  let sensitiveClearArmed = false;
  let sensitiveClearTimer: number | null = null;
  const disarmSensitiveClear = (): void => {
    sensitiveClearArmed = false;
    if (sensitiveClear) sensitiveClear.textContent = 'Clear list';
    sensitiveClearTimer = null;
  };
  sensitiveClear?.addEventListener('click', () => {
    if (!sensitiveClearArmed) {
      sensitiveClearArmed = true;
      sensitiveClear.textContent = 'Click again to confirm clearing';
      sensitiveClearTimer = window.setTimeout(disarmSensitiveClear, 4000);
      setSensitiveNote('Clearing disables blocklist filtering. Click again to confirm.', 'warn');
      return;
    }
    if (sensitiveClearTimer !== null) window.clearTimeout(sensitiveClearTimer);
    disarmSensitiveClear();
    void clearSensitiveWords();
  });

  /* --------------------------------------------------------------- 设置弹窗 */

  const openAdminDialog = (name: string): void => {
    const dialog = adminDialogs.find((item) => item.dataset.adminDialog === name);
    if (!dialog) return;
    for (const other of adminDialogs) if (other !== dialog && other.open) other.close();
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = 'hidden';
    // 词表可能被别人改过，打开时拉一次最新摘要
    if (name === 'sensitive') void refreshSensitiveWords();
  };

  for (const trigger of root.querySelectorAll<HTMLButtonElement>('[data-admin-open]')) {
    trigger.addEventListener('click', () => openAdminDialog(trigger.dataset.adminOpen ?? ''));
  }

  for (const dialog of adminDialogs) {
    dialog.addEventListener('click', (event) => {
      // 点在 ::backdrop 上时 event.target 就是 dialog 本身
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (!adminDialogs.some((item) => item.open)) document.body.style.overflow = '';
    });
    for (const closeButton of dialog.querySelectorAll<HTMLButtonElement>('[data-admin-dialog-close]')) {
      closeButton.addEventListener('click', () => dialog.close());
    }
  }

  /* ------------------------------------------------------------------- 登录 */

  const boot = async (): Promise<void> => {
    const session = await call<{ authenticated: boolean; username?: string; mustChange?: boolean }>('/session');
    if (!session.ok) {
      showLogin(session.error.message ?? 'Cannot connect to admin API.');
      return;
    }
    if (!session.data.authenticated) {
      showLogin();
      return;
    }
    showConsole();
    state.textContent = 'Signed in';
    if (credState) {
      const name = session.data.username ?? '';
      credState.textContent = session.data.mustChange
        ? `Account: ${name}. Change the bootstrap password now.`
        : `Account: ${name}.`;
      credState.dataset.tone = session.data.mustChange ? 'warn' : '';
    }
    if (session.data.mustChange) openAdminDialog("credentials");
    if (!session.data.mustChange) {
      await refreshOverview();
      await refreshQueue();
      await refreshSensitiveWords();
    }
  };

  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    void (async () => {
      const data = new FormData(loginForm);
      const username = String(data.get('username') ?? '');
      const password = String(data.get('password') ?? '');
      loginSubmit.disabled = true;
      setNote('Signing in…');

      const result = await call<{ authenticated: boolean }>('/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      loginSubmit.disabled = false;

      if (!result.ok) {
        const { code, message, attemptsLeft } = result.error;
        if (code === 'admin-locked') {
          setNote(message ?? 'Too many attempts. Try later.', 'error');
        } else if (code === 'origin-not-allowed') {
          /*
           * 后台搬到主站 `/admin` 之后，这一条最容易踩：站点来源没配进 ALLOWED_ORIGIN 时，
           * 登录请求会被同源校验挡下。以前这里统一显示「用户名或口令不正确」，等于把
           * 配置错误伪装成输错口令 —— 排查时会在口令上白耗很久。
           */
          setNote('Origin rejected. Check server ALLOWED_ORIGIN configuration.', 'warn');
        } else if (code === 'admin-bad-credentials') {
          const left = typeof attemptsLeft === 'number' ? ` (${attemptsLeft} attempts remaining)` : '';
          setNote(`${message ?? 'Invalid username or password.'}${left}`, 'error');
        } else {
          setNote(message ?? `Sign-in failed (${code}).`, 'error');
        }
        // 口令字段清空：失败后重试几乎总是手抄错了，留着反而容易连点
        const passwordField = loginForm.querySelector<HTMLInputElement>('#adm-pass');
        if (passwordField) passwordField.value = '';
        return;
      }

      const passwordField = loginForm.querySelector<HTMLInputElement>('#adm-pass');
      if (passwordField) passwordField.value = '';
      await boot();
    })();
  });

  /*
   * 账号与口令。两个字段都可留空（只改一个），但**当前口令必填** ——
   * 这样即使会话 cookie 被劫持，攻击者也改不掉凭据、无法把管理员锁在门外。
   */
  credForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    void (async () => {
      if (!credForm || !credNote || !credSubmit) return;
      const data = new FormData(credForm);
      const username = String(data.get('username') ?? '').trim();
      const newPassword = String(data.get('newPassword') ?? '');
      const confirmPassword = String(data.get('confirmPassword') ?? '');
      const currentPassword = String(data.get('currentPassword') ?? '');

      const showCredNote = (message: string, tone: 'error' | 'warn' | '' = '') => {
        credNote.hidden = false;
        credNote.textContent = message;
        credNote.dataset.tone = tone;
      };

      if (username === '' && newPassword === '') return showCredNote('Enter a new username or password.', 'warn');
      if (newPassword !== '' && newPassword !== confirmPassword) return showCredNote('Passwords do not match.', 'error');
      if (newPassword !== '' && newPassword.length < 16) return showCredNote('Use at least 16 characters.', 'error');
      if (currentPassword === '') return showCredNote('Enter the current password.', 'error');

      credSubmit.disabled = true;
      showCredNote('Saving…');
      const result = await call<{ username: string; mustChange: boolean; passwordChanged: boolean }>('/credentials', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ username, newPassword, currentPassword })
      });
      credSubmit.disabled = false;

      if (!result.ok) {
        showCredNote(result.error.message ?? 'Save failed.', 'error');
        return;
      }
      credForm.reset();
      if (!result.data.mustChange) { await refreshOverview(); await refreshQueue(); await refreshSensitiveWords(); }
      if (credState) {
        credState.textContent = `Account: ${result.data.username}.`;
        credState.dataset.tone = '';
      }
      showCredNote(result.data.passwordChanged ? 'Saved. Password updated and other sessions revoked.' : 'Saved. Other sessions revoked.', '');
    })();
  });

  logoutButton.addEventListener('click', () => {
    void (async () => {
      await call<{ authenticated: boolean }>('/logout', { method: 'POST' });
      showLogin('Signed out.');
    })();
  });

  filters.addEventListener('submit', (event) => {
    event.preventDefault();
    view.tool = toolInput.value.trim().toLowerCase();
    view.search = searchInput.value.trim();
    view.page = 1;
    void refreshQueue();
  });

  resetBtn?.addEventListener('click', () => {
    toolInput.value = '';
    searchInput.value = '';
    view.tool = '';
    view.search = '';
    view.page = 1;
    void refreshQueue();
  });

  prevButton.addEventListener('click', () => {
    if (view.page <= 1) return;
    view.page -= 1;
    void refreshQueue();
  });

  nextButton.addEventListener('click', () => {
    view.page += 1;
    void refreshQueue();
  });

  void boot();
};

const root = document.querySelector<HTMLElement>('[data-admin]');
if (root) init(root);

export {};
