import { Heart } from 'lucide-react';

const weekdays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const weekdayNames = ['Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy', 'Chủ nhật'];

// Use a calendar date rather than the browser's timezone. A guest abroad sees
// the same wedding day as the couple in Vietnam.
export function WeddingDateCalendar({ date, dateLabel }: { date: string; dateLabel: string }) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const selected = new Date(`${date}T00:00:00Z`);
  if (!Number.isFinite(selected.getTime()) || selected.toISOString().slice(0,10) !== date) return null;
  const year = selected.getUTCFullYear(), month = selected.getUTCMonth(), day = selected.getUTCDate();
  const firstDay = new Date(Date.UTC(year, month, 1));
  const offset = (firstDay.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const weeks = Math.ceil((offset + days) / 7);
  const monthLabel = `Tháng ${month + 1} · ${year}`;
  return (
    <div className="wedding-date-calendar">
      <div className="wedding-date-calendar__header">
        <span>SAVE OUR DATE</span>
        <strong>{monthLabel}</strong>
      </div>
      <table aria-label={`Lịch cưới tháng ${month + 1} năm ${year}; ngày cưới ${dateLabel}`}>
        <thead><tr>{weekdays.map((label, index) => <th key={label} scope="col" abbr={weekdayNames[index]}>{label}</th>)}</tr></thead>
        <tbody>{Array.from({ length: weeks }, (_, week) => <tr key={week}>
          {weekdays.map((label, weekday) => {
            const value = week * 7 + weekday - offset + 1;
            return <td key={label}>{value > 0 && value <= days && (
              value === day
                ? <span className="wedding-date-calendar__selected" aria-label={`Ngày cưới ${value}`}><Heart aria-hidden="true" />{value}</span>
                : <span>{value}</span>
            )}</td>;
          })}
        </tr>)}</tbody>
      </table>
      <p><Heart aria-hidden="true" /> Một ngày đáng nhớ · <time dateTime={date}>{dateLabel}</time></p>
    </div>
  );
}
