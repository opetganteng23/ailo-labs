import Link from "next/link";

type Entry = { _id: string; borrowerName: string; status: string; startDateTime: string | Date; endDateTime: string | Date; lab?: { name?: string }; device?: { name?: string } };

const DAY = 864e5;
const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16];
// Both labs are in Western Indonesia Time (UTC+7, no daylight saving), wherever the server runs.
const WIB = 7 * 36e5;
const wib = (d: string | Date | number) => new Date(new Date(d).getTime() + WIB);
const iso = (d: Date) => d.toISOString().slice(0, 10);
const say = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-GB", { ...o, timeZone: "UTC" });

const todayWib = () => iso(wib(Date.now()));
/** Midnight in Western Indonesia Time today, as a real moment. */
export const startOfToday = () => new Date(Date.parse(todayWib()) - WIB);

/** Monday 00:00 of the week that holds `day` (YYYY-MM-DD), kept as a UTC date that reads as local time. */
export function weekOf(day?: string): Date {
  const valid = day && /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(Date.parse(day));
  const d = new Date(valid ? day : todayWib());
  return new Date(d.getTime() - ((d.getUTCDay() + 6) % 7) * DAY);
}

/** One week of lab requests, 08:00 to 17:00. Pending is peach, approved teal. */
export function WeekCalendar({ monday, items, href }: { monday: Date; items: Entry[]; href: (week: string) => string }) {
  const days = Array.from({ length: 7 }, (_, i) => new Date(monday.getTime() + i * DAY));
  const today = todayWib();
  const shown = items.flatMap((b) => {
    const from = wib(b.startDateTime);
    const to = wib(b.endDateTime);
    const col = days.findIndex((d) => iso(d) === iso(from));
    if (col < 0) return [];
    const start = Math.min(16, Math.max(8, from.getUTCHours()));
    const end = iso(to) === iso(from) ? Math.min(17, Math.max(start + 1, Math.ceil(to.getUTCHours() + to.getUTCMinutes() / 60))) : 17;
    return [{ b, from, to, col, start, end, lane: 0, lanes: 1 }];
  });
  // Requests at the same hour sit side by side.
  for (const e of shown) {
    const same = shown.filter((x) => x.col === e.col && x.start < e.end && x.end > e.start);
    e.lanes = same.length;
    e.lane = same.indexOf(e);
  }
  const hhmm = (d: Date) => d.toISOString().slice(11, 16);

  return (
    <section className="wk" aria-label="Week calendar">
      <header>
        <Link href={href(iso(new Date(monday.getTime() - 7 * DAY)))} aria-label="Previous week">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m15 5-7 7 7 7" />
          </svg>
        </Link>
        <h2>
          {say(days[0], { day: "numeric", month: "short" })} to {say(days[6], { day: "numeric", month: "short", year: "numeric" })}
        </h2>
        <Link href={href(iso(new Date(monday.getTime() + 7 * DAY)))} aria-label="Next week">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 5 7 7-7 7" />
          </svg>
        </Link>
        <span className="wk-key">
          <i data-st="pending" /> Waiting
          <i data-st="approved" /> Approved
        </span>
      </header>
      <div className="wk-scroll">
        <div className="wk-grid">
          <b />
          {days.map((d, i) => (
            <b key={iso(d)} className={iso(d) === today ? "now" : undefined} style={{ gridColumn: i + 2, gridRow: 1 }}>
              {say(d, { weekday: "short" })} <i>{d.getUTCDate()}</i>
            </b>
          ))}
          {HOURS.map((h, r) => (
            <time key={h} style={{ gridRow: r + 2 }}>
              {String(h).padStart(2, "0")}:00
            </time>
          ))}
          {HOURS.flatMap((h, r) => days.map((d, i) => <span key={`${h}-${i}`} className={i > 4 ? "cell we" : "cell"} style={{ gridColumn: i + 2, gridRow: r + 2 }} />))}
          {shown.map(({ b, from, to, col, start, end, lane, lanes }) => (
            <a
              key={String(b._id)}
              href={`#b-${b._id}`}
              className="ev"
              data-st={b.status}
              title={`${b.borrowerName}, ${b.device?.name ?? b.lab?.name ?? ""}`}
              style={{ gridColumn: col + 2, gridRow: `${start - 6} / ${end - 6}`, width: `calc(${100 / lanes}% - 6px)`, marginLeft: `calc(${(lane * 100) / lanes}% + 3px)` }}
            >
              <b>{b.borrowerName}</b>
              <span>
                {hhmm(from)} to {hhmm(to)}
              </span>
              <span>{b.device?.name ?? b.lab?.name}</span>
            </a>
          ))}
        </div>
        {shown.length === 0 && <p className="wk-nil">No booking requests this week.</p>}
      </div>
    </section>
  );
}
