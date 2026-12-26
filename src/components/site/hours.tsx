import { hoursText, openingDays } from "@/lib/clinic";

export function Hours({ today }: { today: string }) {
  return (
    <dl className="hours">
      {openingDays.map(([day, opens]) => (
        <div key={day} className={day === today ? "now" : undefined}>
          <dt>{day}</dt>
          <dd>{hoursText(opens)}</dd>
        </div>
      ))}
    </dl>
  );
}
