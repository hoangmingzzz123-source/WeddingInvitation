export const boothCopyLimits = { headline: 56, subtitle: 78 } as const;
export type BoothCopy = Record<keyof typeof boothCopyLimits, string>;

export function normalizeBoothCopy(value: unknown): BoothCopy | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const { headline, subtitle } = value as Partial<BoothCopy>;
  if (typeof headline !== 'string' || typeof subtitle !== 'string'
    || headline.length > boothCopyLimits.headline || subtitle.length > boothCopyLimits.subtitle
    || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/u.test(headline + subtitle)) return null;
  const line = (text: string) => text.normalize('NFC').replace(/\s+/gu, ' ').trim();
  return { headline: line(headline), subtitle: line(subtitle) };
}
