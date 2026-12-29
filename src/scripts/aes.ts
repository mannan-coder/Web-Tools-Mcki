const root = document.querySelector<HTMLElement>('[data-aes]');

if (root) {
  const zh = root.dataset.locale === 'zh';
  const text = root.querySelector<HTMLTextAreaElement>('[data-text]');
  const passphrase = root.querySelector<HTMLInputElement>('[data-passphrase]');
  const output = root.querySelector<HTMLElement>('[data-output]');
  const toast = document.querySelector<HTMLElement>('.toast');

  const toBase64 = (bytes: Uint8Array) => {
    let binary = '';
    bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
    return btoa(binary);
  };

  let generation = 0;
  const copyButton = root.querySelector<HTMLButtonElement>('[data-copy]');
  const invalidate = () => {
    generation++;
    if (output) { output.textContent = ''; output.dataset.tone = ''; }
    if (copyButton) copyButton.disabled = true;
  };
  root.addEventListener('input', invalidate);
  root.addEventListener('change', invalidate);
  invalidate();
  const show = (message: string, isError = false) => {
    if (!output) return;
    output.textContent = message;
    output.dataset.tone = isError ? 'error' : 'ok';
    if (copyButton) copyButton.disabled = isError || !message;
  };

  const deriveKey = async (secret: string, salt: Uint8Array) => {
    const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: salt as BufferSource, iterations: 100000, hash: 'SHA-256' },
      material,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  };

  const encrypt = async () => {
    invalidate();
    const current = generation;
    const secret = passphrase?.value ?? '';
    const value = text?.value ?? '';
    if (secret === '') return show(zh ? '请先输入口令。' : 'Enter a passphrase first.', true);
    if (value === '') return show(zh ? '请输入要加密的文本。' : 'Enter the text to encrypt.', true);
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(secret, salt);
    const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(value)));
    const combined = new Uint8Array(salt.length + iv.length + cipher.length);
    combined.set(salt);
    combined.set(iv, salt.length);
    combined.set(cipher, salt.length + iv.length);
    if (current === generation) show(toBase64(combined));
  };

  const decrypt = async () => {
    invalidate();
    const current = generation;
    const secret = passphrase?.value ?? '';
    const value = (text?.value ?? '').trim();
    if (secret === '') return show(zh ? '请先输入口令。' : 'Enter a passphrase first.', true);
    if (value === '') return show(zh ? '请粘贴密文。' : 'Paste the ciphertext first.', true);
    try {
      const combined = Uint8Array.from(atob(value.replace(/\s/g, '')), (character) => character.charCodeAt(0));
      if (combined.length < 44) throw new Error('Invalid ciphertext length');
      const salt = combined.slice(0, 16);
      const iv = combined.slice(16, 28);
      const cipher = combined.slice(28);
      const key = await deriveKey(secret, salt);
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher);
      if (current === generation) show(new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(plain));
    } catch {
      if (current === generation) show(zh ? '解密失败：口令不正确，或密文已损坏。' : 'Decryption failed: wrong passphrase or damaged ciphertext.', true);
    }
  };

  root.querySelector('[data-encrypt]')?.addEventListener('click', () => { const pending = encrypt(); const current = generation; void pending.catch(() => { if (current === generation) show('Encryption failed. Check browser crypto support and input size.', true); }); });
  root.querySelector('[data-decrypt]')?.addEventListener('click', () => { void decrypt(); });
  root.querySelector('[data-copy]')?.addEventListener('click', () => {
    const value = output?.textContent ?? '';
    if (value === '' || output?.dataset.tone === 'error') return;
    void navigator.clipboard.writeText(value).then(() => {
      if (!toast) return;
      toast.textContent = zh ? '已复制' : 'Copied';
      toast.dataset.state = 'visible';
      window.setTimeout(() => { toast.dataset.state = ''; }, 2000);
    }).catch(() => { if (toast) { toast.textContent = 'Clipboard unavailable'; toast.dataset.state = 'visible'; } });
  });
}

export {};
