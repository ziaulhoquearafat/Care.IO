import { Notice } from "@/components/ui/notice";
import { clinic } from "@/lib/clinic";

/** A doctor account that never went through an application has no page to edit. */
export function NoPractice() {
  return <Notice tone="wait" title="There’s no doctor page on this account">Call the desk on {clinic.phone}.</Notice>;
}
