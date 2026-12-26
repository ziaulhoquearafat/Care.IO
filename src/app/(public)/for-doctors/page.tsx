import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Motion } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { Week } from "./week";
import "./join.css";

export const metadata: Metadata = { title: "For doctors", description: "Set your own days and fee. We run the desk, the queue and the payments. Apply to join Care.IO." };

const evening = [
  ["4:50 pm", "Your room is ready", "Tonight’s list is on the screen, with names, ages and reasons."],
  ["5:00 pm", "You press “Call next”", "The patient’s serial shows outside. The desk sends them in."],
  ["5:12 pm", "You write the prescription", "Type it, print it, sign it. A copy goes to the patient’s account."],
  ["6:20 pm", "You’re running late", "Say by how much. Everyone still waiting gets a message."],
  ["8:00 pm", "You go home", "The desk has counted the cash and closed your list."],
];

const joining = [
  ["You apply", "About ten minutes, with your papers at hand."],
  ["We read it", "We match your BMDC number and look at every certificate."],
  ["We meet", "Come and see the room. Bring the originals."],
  ["Your page goes up", "You set your hours, and patients can book."],
];

const asked = [
  ["Can I keep my hospital job?", "Yes. You choose which days and hours you sit here."],
  ["What if I need a day off?", "Mark it in your calendar. Patients can’t book you on those days."],
  ["Who sees my patients’ notes?", "You do. The desk sees names, times and payments, never prescriptions or notes."],
  ["What does it cost to join?", "Nothing. The clinic keeps a share of each fee, and that share is written in your agreement."],
];

const apply = "/for-doctors/apply";

export default function ForDoctorsPage() {
  return (
    <Motion className="joining">
      <section data-hero className="opening on-navy">
        <div>
          <h1 data-lines>Bring your stethoscope.</h1>
          <p data-rise>The room, the desk, the queue and the payments are already here.</p>
          <div data-rise className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="sky" size="lg"><Link href={apply}>Apply to join</Link></Button>
            <Button asChild variant="outline" size="lg"><a href="#week">Work out a week</a></Button>
          </div>
        </div>
        <div className="pic"><Image data-drift src="/photos/scope.webp" alt="A doctor in a white coat holding a red stethoscope" fill priority sizes="(max-width: 1000px) 100vw, 50vw" /></div>
      </section>

      <section className="wrap deal">
        <div>
          <h2 data-lines>You decide</h2>
          <ul data-wipe>{["Which days you sit", "When you start and stop", "What a visit costs", "When you’re away"].map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
        <div className="ours">
          <h2 data-lines>We handle</h2>
          <ul data-wipe>{["Phone calls and bookings", "The queue outside your door", "Cash, cards and refunds", "Reminders to patients"].map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      </section>

      <section id="week" className="week"><Week /></section>

      <section className="day">
        <div className="wrap">
          <div>
            <div className="stick">
              <h2 data-lines>An evening here</h2>
              <p className="lead">You open one screen. The desk does the rest.</p>
              <Image data-reveal src="/photos/d3.webp" alt="A doctor in blue scrubs, smiling" width={600} height={900} sizes="300px" />
            </div>
          </div>
          <ol>
            {evening.map(([at, title, text]) => (
              <li key={at} data-reveal><time>{at}</time><h3>{title}</h3><p>{text}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <div className="photo"><Image data-drift src="/photos/join.webp" alt="Two doctors talking in front of a screen" fill sizes="100vw" /></div>

      <section className="steps on-navy">
        <div className="wrap">
          <h2 data-lines>How joining works</h2>
          <ol data-wipe>{joining.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol>
        </div>
      </section>

      <section className="wrap asked">
        <h2 data-lines>Doctors ask us</h2>
        <div>
          {asked.map(([question, answer]) => (
            <details key={question} data-reveal><summary>{question}</summary><p>{answer}</p></details>
          ))}
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2 data-lines>Have your BMDC number ready</h2>
          <Button asChild size="lg" className="bg-white text-[#0d2036] hover:bg-sky-tint"><Link href={apply}>Apply to join</Link></Button>
        </div>
      </section>
    </Motion>
  );
}
