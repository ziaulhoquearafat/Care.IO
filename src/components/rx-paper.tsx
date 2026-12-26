import { clinic } from "@/lib/clinic";
import { dayLabel } from "@/lib/time";
import { foods, type Rx } from "@/lib/validation";

export type Sheet = Rx & {
  day: string; name: string; age: number | null; signed: boolean; corrected?: boolean;
  doctor: { name: string; line: string; bmdcNo: string };
};

/** The prescription as it prints. It stays white in the dark theme, like the paper it becomes. */
export function RxPaper({ sheet: s }: { sheet: Sheet }) {
  return (
    <article className="rx-paper grid gap-4 rounded-control bg-white p-6 text-ui wrap-anywhere text-[#0d2036] shadow-dialog sm:p-8">
      <header className="flex justify-between gap-4 border-b-2 border-[#0d2036] pb-3">
        <div><b className="block font-semibold">{s.doctor.name}</b>{s.doctor.line}<br />BMDC {s.doctor.bmdcNo}</div>
        <div className="text-right"><b className="block font-semibold">Care.IO</b>{clinic.address}</div>
      </header>
      <p className="flex flex-wrap justify-between gap-2">
        <b className="font-semibold">{s.name}{s.age !== null && `, ${s.age}`}</b>
        <span>{dayLabel(s.day)} {s.day.slice(0, 4)}</span>
      </p>
      {s.found && <p className="whitespace-pre-line">{s.found}</p>}
      {!!s.meds.length && (
        <ol className="grid list-decimal gap-2.5 pl-5">
          {s.meds.map((m, i) => (
            <li key={i}>
              <b className="font-semibold">{m.name || "Medicine"}</b>
              <br />{m.morning}+{m.noon}+{m.night}, {foods[m.food]}{m.days ? `, ${m.days} ${Number(m.days) === 1 ? "day" : "days"}` : ""}
            </li>
          ))}
        </ol>
      )}
      {s.tests && <p className="whitespace-pre-line"><b className="font-semibold">Tests:</b> {s.tests}</p>}
      {s.advice && <p className="whitespace-pre-line">{s.advice}</p>}
      {s.back && <p><b className="font-semibold">Come back in {s.back}</b></p>}
      <p className="mt-4 min-w-52 justify-self-end border-t border-[#51657d] pt-1.5 text-center text-small">
        {s.signed ? `Signed by ${s.doctor.name}${s.corrected ? ", corrected the same day" : ""}` : "Not signed yet"}
      </p>
    </article>
  );
}
