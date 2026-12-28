const root = document.querySelector<HTMLElement>('[data-bcrypt]');

if (root) {
  const zh = root.dataset.locale === 'zh';
  const text = root.querySelector<HTMLTextAreaElement>('[data-text]');
  const rounds = root.querySelector<HTMLSelectElement>('[data-rounds]');
  const output = root.querySelector<HTMLElement>('[data-output]');
  const toast = document.querySelector<HTMLElement>('.toast');

  const show = (message: string, isError = false) => {
    if (!output) return;
    output.textContent = message;
    output.dataset.tone = isError ? 'error' : 'ok';
  };

  const lines = () => (text?.value ?? '').split('\n');
  const validPassword = (password: string) => new TextEncoder().encode(password).length <= 72;

  const hash = async () => {
    const password = text?.value ?? '';
    if (!password) return show(zh ? '请输入要哈希的密码。' : 'Enter the password to hash.', true);
    const bcrypt = (await import('bcryptjs')).default;
    if (!validPassword(password)) return show('Bcrypt passwords must not exceed 72 UTF-8 bytes.', true);
    const salt = await bcrypt.genSalt(Number(rounds?.value ?? '10'));
    show(await bcrypt.hash(password, salt));
  };

  const verify = async () => {
    const [rawDigest, ...passwordLines] = lines();
    const digest = rawDigest.trim();
    const password = passwordLines.join('\n');
    if (!password || !digest) {
      return show(zh ? '校验需要两行：第一行密码，第二行哈希。' : 'Verification needs the hash on the first line, then the password.', true);
    }
    const bcrypt = (await import('bcryptjs')).default;
    if (!validPassword(password)) return show('Bcrypt passwords must not exceed 72 UTF-8 bytes.', true);
    if (!/^\$2[aby]\$(0[4-9]|1[0-4])\$[./A-Za-z0-9]{53}$/.test(digest)) return show('Invalid bcrypt hash or unsupported cost (4–14).', true);
    const matches = await bcrypt.compare(password, digest);
    show(matches
      ? (zh ? '✓ 匹配：这个密码与该哈希一致。' : '✓ Match: the password belongs to this hash.')
      : (zh ? '✗ 不匹配：密码与该哈希不一致。' : '✗ No match: the password does not belong to this hash.'), !matches);
  };

  root.querySelector('[data-hash]')?.addEventListener('click', () => { void hash().catch(() => show('Hashing failed.', true)); });
  root.querySelector('[data-verify]')?.addEventListener('click', () => { void verify().catch(() => show('Verification failed.', true)); });
  root.querySelector('[data-copy]')?.addEventListener('click', () => {
    const value = output?.textContent ?? '';
    if (value === '') return;
    void navigator.clipboard.writeText(value).then(() => {
      if (!toast) return;
      toast.textContent = zh ? '已复制' : 'Copied';
      toast.dataset.state = 'visible';
      window.setTimeout(() => { toast.dataset.state = ''; }, 2000);
    });
  });
}

export {};
