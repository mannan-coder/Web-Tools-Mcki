const key = 'mcki-library-v1';
type Library = { saved: string[]; recent: string[] };
const read = (): Library => {
  try { const data = JSON.parse(localStorage.getItem(key) || '{}'); const clean = (v: unknown) => Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && /^[a-z0-9-]+$/.test(x)).slice(0, 30) : []; return { saved: clean(data.saved), recent: clean(data.recent) }; } catch { return { saved: [], recent: [] }; }
};
const write = (data: Library) => { try { localStorage.setItem(key, JSON.stringify(data)); return true; } catch { return false; } };
const panel = document.querySelector<HTMLElement>('[data-studio-tool]');
if (panel?.dataset.studioTool) {
  const slug = panel.dataset.studioTool;
  const state = read(); state.recent = [slug, ...state.recent.filter(x => x !== slug)].slice(0, 12); write(state);
  const favorite = panel.querySelector<HTMLButtonElement>('[data-favorite]');
  const status = panel.querySelector<HTMLElement>('[data-studio-status]');
  const zh = document.documentElement.lang.startsWith('zh');
  const update = () => { const saved = read().saved.includes(slug); favorite?.setAttribute('aria-pressed', String(saved)); if (favorite) favorite.textContent = saved ? (zh ? '已收藏' : 'Saved ★') : (zh ? '收藏' : 'Save tool ☆'); };
  update(); favorite?.addEventListener('click', () => { const next = read(); next.saved = next.saved.includes(slug) ? next.saved.filter(x => x !== slug) : [slug, ...next.saved].slice(0, 30); if (!write(next) && status) status.textContent = zh ? '存储不可用' : 'Browser storage unavailable'; update(); });
  panel.querySelector('[data-share-tool]')?.addEventListener('click', async () => { try { await navigator.clipboard.writeText(location.origin + location.pathname); if (status) status.textContent = zh ? '已复制' : 'Link copied'; } catch { if (status) status.textContent = zh ? '请复制地址栏链接' : 'Copy the URL from your address bar'; } });
}
const library = document.querySelector<HTMLElement>('[data-studio-library]');
if (library) {
  const items = library.querySelector('[data-library-items]');
  const links = [...library.querySelectorAll<HTMLAnchorElement>('[data-library-index] a')];
  const render = () => { const state = read(); items?.replaceChildren(); for (const slug of [...new Set([...state.saved, ...state.recent])]) { const source = links.find(a => a.dataset.slug === slug); if (!source) continue; const link = source.cloneNode(true) as HTMLAnchorElement; if (state.saved.includes(slug)) link.textContent = '★ ' + link.textContent; items?.append(link); } library.hidden = !items?.childElementCount; };
  library.querySelector('[data-clear-library]')?.addEventListener('click', () => { write({ saved: [], recent: [] }); render(); }); render();
}
