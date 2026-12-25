const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ');

export function usernameSuggestions(fullName: string, suffix = ''): string[] {
  const parts = fold(fullName).split(/\s+/).filter(Boolean);
  if (!parts.length) return [];
  const first = parts[0];
  if (parts.length === 1) return [first + suffix];
  const surname = parts.length >= 3 ? parts[parts.length - 2] : parts[1];
  const second = parts.length >= 3 ? parts[parts.length - 1] : '';
  const candidates = [
    `${first}.${surname}`,
    `${first[0]}${surname}`,
    `${first}${surname}`,
    `${first}_${surname}`,
    `${surname}.${first}`,
    second ? `${first[0]}${surname}${second[0]}` : `${surname}${first[0]}`,
  ];
  return [...new Set(candidates.map((c) => c + suffix))];
}
