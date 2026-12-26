import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Motion } from "@/components/motion";
import { Button } from "@/components/ui/button";
import "./about.css";

export const metadata: Metadata = { title: "About us", description: "One clinic in Dhanmondi with one front desk. You see the fee and the free times before you book." };

const vows = [
  ["v1", "You see the fee before you book.", "One price per visit, the same online and at the desk. No booking charge. Come back within 14 days and it’s half."],
  ["v2 on-navy", "You come at your minute, not at dawn.", "Every visit has twenty minutes of its own. If the queue slips by more than fifteen, we message you."],
  ["v3", "A person checks every doctor.", "We match the BMDC number and read the original certificates before a doctor’s page goes up."],
];

const wont = [
  ["Emergencies.", "Severe chest pain, heavy bleeding, trouble breathing: call 999."],
  ["Surgery.", "Only minor procedures."],
  ["Lab tests.", "Your doctor writes what you need. You choose where to have it done."],
  ["Selling your details.", "Not to anyone, for any reason."],
];

export default function AboutPage() {
  return (
    <Motion className="about">
      <section data-hero className="lift on-navy">
        <Image data-drift src="/photos/room.webp" alt="A bright treatment room with a large window" fill sizes="100vw" priority />
        <div className="veil" />
        <h1 data-rise>Come in.<br />You’re on time.</h1>
        <p data-rise>Care.IO is one clinic in Dhanmondi, with one front desk.</p>
      </section>
      <section className="wrap why">
        <p data-words>Most of a doctor’s visit isn’t the doctor. It’s the phone that rings out, the queue nobody can see and the fee you learn at the end. We kept the doctor and worked on everything around it.</p>
      </section>
      <section aria-label="What we do differently">
        {vows.map(([tone, title, text]) => (
          <article key={tone} className={`vow ${tone}`}>
            <h2 data-lines>{title}</h2>
            <p data-reveal>{text}</p>
          </article>
        ))}
      </section>
      <section className="wrap wont">
        <h2 data-lines>What we don’t do</h2>
        <ul data-wipe>
          {wont.map(([what, text]) => <li key={what}><b>{what}</b> {text}</li>)}
        </ul>
      </section>
      <section className="lastcall on-navy">
        <Image data-drift src="/photos/desk.webp" alt="The front desk of the clinic" fill sizes="100vw" />
        <div className="wrap">
          <h2 data-lines>See for yourself</h2>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="sky" size="lg"><Link href="/doctors">Choose a doctor</Link></Button>
            <Button asChild variant="outline" size="lg"><Link href="/contact">Find us</Link></Button>
          </div>
        </div>
      </section>
    </Motion>
  );
}
