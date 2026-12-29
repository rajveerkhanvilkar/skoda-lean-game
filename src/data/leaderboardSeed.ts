export const AVATAR_PALETTE = [
  '#e24b3a',
  '#3598db',
  '#8b5cf6',
  '#27c06d',
  '#e67e22',
  '#0e8a6d',
  '#d946ef',
  '#0284c7',
];

export function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}
