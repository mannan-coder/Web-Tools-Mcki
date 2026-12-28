const leftRotate = (value: number, amount: number) => (value << amount) | (value >>> (32 - amount));
export const md5 = (value: string) => {
    const message = new TextEncoder().encode(value);
    const length = (((message.length + 9 + 63) >> 6) << 6);
    const data = new Uint8Array(length);
    data.set(message);
    data[message.length] = 0x80;
    const bits = BigInt(message.length) * 8n;
    const view = new DataView(data.buffer);
    view.setUint32(length - 8, Number(bits & 0xffffffffn), true);
    view.setUint32(length - 4, Number(bits >> 32n), true);
    const shifts = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
    const constants = Array.from({ length: 64 }, (_, index) => Math.floor(Math.abs(Math.sin(index + 1)) * 0x100000000) >>> 0);
    let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
    for (let offset = 0; offset < length; offset += 64) {
      let a = a0, b = b0, c = c0, d = d0;
      const chunk = Array.from({ length: 16 }, (_, index) => view.getUint32(offset + index * 4, true));
      for (let index = 0; index < 64; index++) {
        let f: number, g: number;
        if (index < 16) { f = (b & c) | (~b & d); g = index; }
        else if (index < 32) { f = (d & b) | (~d & c); g = (5 * index + 1) % 16; }
        else if (index < 48) { f = b ^ c ^ d; g = (3 * index + 5) % 16; }
        else { f = c ^ (b | ~d); g = (7 * index) % 16; }
        const previousD = d;
        d = c;
        c = b;
        b = (b + leftRotate((a + f + constants[index] + chunk[g]) >>> 0, shifts[index])) >>> 0;
        a = previousD;
      }
      a0 = (a0 + a) >>> 0; b0 = (b0 + b) >>> 0; c0 = (c0 + c) >>> 0; d0 = (d0 + d) >>> 0;
    }
    const hex = (number: number) => [number & 0xff, (number >>> 8) & 0xff, (number >>> 16) & 0xff, number >>> 24].map((byte) => byte.toString(16).padStart(2, '0')).join('');
    return hex(a0) + hex(b0) + hex(c0) + hex(d0);
  };
export const digest = async (algorithm: 'SHA-1' | 'SHA-256' | 'SHA-512', value: string) => {
    const buffer = await crypto.subtle.digest(algorithm, new TextEncoder().encode(value));
    return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, '0')).join('');
  };
