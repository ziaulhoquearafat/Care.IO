import { Badge } from "@/components/ui/badge";
import { dayLabel, meetingTime, taka } from "@/lib/time";
import type { allPayments } from "@/server/payments";

const states = { paid: ["ok", "Paid"], refund_pending: ["wait", "To return"], refunded: ["off", "Returned"] } as const;
type Row = Awaited<ReturnType<typeof allPayments>>[number];

export function PaymentRows({ rows, action }: { rows: Row[]; action?: (row: Row) => React.ReactNode }) {
  return (
    <ul className="divide-y border-t">
      {rows.map((r) => {
        const [tone, word] = states[r.status as keyof typeof states];
        return (
          <li key={r.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 px-[18px] py-3">
            <b className="w-24 font-display text-heading-sm font-semibold">{taka(r.amount)}</b>
            <div className="min-w-[220px] flex-1">
              <b className="font-semibold wrap-anywhere">{r.name}{r.phone && `, ${r.phone}`}</b>
              <p className="text-muted-foreground">{r.provider}, {meetingTime(r.at)}{r.day && `. Visit ${dayLabel(r.day)}`}</p>
              <p className="text-small wrap-anywhere text-muted-foreground">{r.tranId}{r.reference && `, ${r.reference}`}</p>
              {r.status === "refund_pending" && r.reason && <p className="text-small">{r.reason}</p>}
            </div>
            <p className="flex gap-1.5">
              {r.risky && <Badge tone="bad">Gateway flags it risky</Badge>}
              <Badge tone={tone}>{word}</Badge>
            </p>
            {action?.(r)}
          </li>
        );
      })}
    </ul>
  );
}
