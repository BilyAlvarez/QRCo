const group = (digits: string, sizes: number[]): string => {
  const parts: string[] = [];
  let i = 0;
  for (const size of sizes) {
    if (i >= digits.length) break;
    parts.push(digits.slice(i, i + size));
    i += size;
  }
  if (i < digits.length) parts.push(digits.slice(i));
  return parts.join(' ');
};

export function maskPhone(value: string): string {
  const international = value.trimStart().startsWith('+');
  const digits = value.replace(/\D/g, '').slice(0, 15);
  if (!digits) return international ? '+' : '';
  if (international) {
    const cc = digits.startsWith('1') || digits.startsWith('7') ? 1 : 2;
    return `+${digits.slice(0, cc)}${digits.length > cc ? ' ' : ''}${group(digits.slice(cc), [3, 3, 4])}`;
  }
  if (digits.length <= 7) return group(digits, [3, 4]);
  return group(digits, [3, 3, 4]);
}

export const maskEmail = (value: string): string => value.replace(/\s/g, '').toLowerCase();

export const maskUrl = (value: string): string => value.replace(/\s/g, '');

export const isValidEmail = (email = ''): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export const isValidPhone = (phone = ''): boolean => phone.replace(/\D/g, '').length >= 7 && /^[+()\-\s\d]+$/.test(phone.trim());

export const isValidUrl = (url = ''): boolean => /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(:\d+)?([/?#][^\s]*)?$/i.test(url.trim());

export const phoneDigits = (phone: string): string => phone.replace(/[^\d+]/g, '');
