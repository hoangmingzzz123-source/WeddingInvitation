import type { InvitationStudioConfig } from '../types/admin';
export type StudioGuest = InvitationStudioConfig['guests'][number];

// Excel's copied cells are tab-separated; support CSV with quoted fields too.
export function parseGuestRows(input: string): Array<Omit<StudioGuest, 'id'>> {
  const source = input.replace(/^\uFEFF/, '').trim();
  if (!source) return [];
  const delimiter = source.includes('\t') ? '\t' : source.includes(';') && !source.includes(',') ? ';' : ',';
  const rows: string[][] = [];
  let row: string[] = [], value = '', quoted = false;
  for (let index = 0; index < source.length; index++) {
    const char = source[index];
    if (char === '"') {
      if (quoted && source[index + 1] === '"') { value += '"'; index++; }
      else quoted = !quoted;
    } else if (!quoted && (char === delimiter || char === '\n' || char === '\r')) {
      row.push(value.trim()); value = '';
      if (char !== delimiter) {
        rows.push(row); row = [];
        if (char === '\r' && source[index + 1] === '\n') index++;
      }
    } else value += char;
  }
  row.push(value.trim()); rows.push(row);
  if (quoted) throw new Error('Tệp có dấu ngoặc kép chưa đóng. Kiểm tra lại dữ liệu.');
  const side = (text = '') => /^(nhà trai|trai|groom)$/i.test(text) ? 'groom' as const : /^(nhà gái|gái|bride)$/i.test(text) ? 'bride' as const : undefined;
  return rows.filter((r, i) => r[0] && !(i === 0 && /^(tên|họ tên|tên khách|tên khách mời|name)$/i.test(r[0])))
    .map(r => ({ name: r[0].slice(0,80), group: r[1]?.slice(0,60) || undefined, side: side(r[2]), greeting: 'friendly' as const }));
}
