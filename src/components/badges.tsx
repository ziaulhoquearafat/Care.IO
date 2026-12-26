import { Badge } from "@/components/ui/badge";
import { taka } from "@/lib/time";
import type { Visit } from "@/server/appointments";

const status = { pending_payment: ["wait", "Not paid yet"], expired: ["off", "Hold ran out"], confirmed: ["info", "Booked"], checked_in: ["wait", "Waiting"], completed: ["ok", "Seen"], cancelled: ["off", "Cancelled"], no_show: ["bad", "Didn’t come"] } as const;

export function StatusBadge({ visit }: { visit: Visit }) {
  const [tone, word] = status[visit.status];
  return <Badge tone={tone}>{word}</Badge>;
}

export function PayBadge({ visit }: { visit: Visit }) {
  if (visit.pay === "refund_pending") return <Badge tone="wait">{taka(visit.fee)} to be returned</Badge>;
  if (visit.pay === "refunded") return <Badge tone="off">{taka(visit.fee)} returned</Badge>;
  if (visit.pay === "paid") return <Badge tone="ok">{taka(visit.fee)} paid</Badge>;
  if (visit.status === "pending_payment") return <Badge tone="wait">{taka(visit.fee)}, paying online</Badge>;
  return visit.status === "cancelled" || visit.status === "no_show" ? null : <Badge tone="wait">{taka(visit.fee)} at the desk</Badge>;
}
