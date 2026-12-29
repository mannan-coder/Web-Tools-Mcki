import { encryptText, decryptText } from '../lib/aes-text';

const root = document.querySelector<HTMLElement>('[data-aes]');

if (root) {
  const zh = root.dataset.locale === 'zh';
  const text = root.querySelector<HTMLTextAreaElement>('[data-text]');
  const passphrase = root.querySelector<HTMLInputElement>('[data-passphrase]');
  const output = root.querySelector<HTMLElement>('[data-output]');
  const toast = document.querySelector<HTMLElement>('.toast');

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

  const encrypt = async () => {
    invalidate();
    const current = generation;
    const secret = passphrase?.value ?? '';
    const value = text?.value ?? '';
    if (secret === '') return show(zh ? '请先输入口令。' : 'Enter a passphrase first.', true);
    if (value === '') return show(zh ? '请输入要加密的文本。' : 'Enter the text to encrypt.', true);
    const result = await encryptText(secret, value);
    if (current === generation) show(result);
  };

  const decrypt = async () => {
    invalidate();
    const current = generation;
    const secret = passphrase?.value ?? '';
    const value = (text?.value ?? '').trim();
    if (secret === '') return show(zh ? '请先输入口令。' : 'Enter a passphrase first.', true);
    if (value === '') return show(zh ? '请粘贴密文。' : 'Paste the ciphertext first.', true);
    try {
      const result = await decryptText(secret, value);
      if (current === generation) show(result);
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
