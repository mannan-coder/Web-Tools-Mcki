export function validateBcryptPassword(password: string) {
  if (!password.length) throw new Error('Enter a password.');
  if (new TextEncoder().encode(password).length > 72) throw new Error('Bcrypt passwords must not exceed 72 UTF-8 bytes.');
}
export async function hashPassword(password: string, cost: number) {
  validateBcryptPassword(password);
  if (!Number.isInteger(cost) || cost < 4 || cost > 14) throw new Error('Unsupported bcrypt cost (4–14).');
  const bcrypt = (await import('bcryptjs')).default;
  return bcrypt.hash(password, cost);
}
export async function verifyPassword(password: string, digest: string) {
  validateBcryptPassword(password);
  if (!/^\$2[aby]\$(0[4-9]|1[0-4])\$[./A-Za-z0-9]{53}$/.test(digest)) throw new Error('Invalid bcrypt hash or unsupported cost (4–14).');
  const bcrypt = (await import('bcryptjs')).default;
  return bcrypt.compare(password, digest);
}
