import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Form from "next/form";
import { connection } from "next/server";
import { DoctorCard } from "@/components/doctors/card";
import { Refund } from "@/components/home/refund";
import { HomeMotion } from "@/components/home/scene";
import { Hours } from "@/components/site/hours";
import { Button } from "@/components/ui/button";
import { clinic, openState } from "@/lib/clinic";
import { comingDays } from "@/lib/slots";
import { dayLabel, taka, todayKey } from "@/lib/time";
import { publicDoctors, publicSpecialties } from "@/server/public";
import "./home.css";

export const metadata: Metadata = {
  title: "Care.IO | The right doctor, this week",
  description: "Specialist doctors under one roof in Dhanmondi. See who is free and what it costs before you go.",
};

const rooms = [
  ["g1", "room", "A treatment room with a large window", "Treatment room", 1200, 802],
  ["g2", "talk", "A doctor laughing with a patient", "Time to talk it through", 1400, 913],
  ["g3", "ward", "A row of clean beds with curtains", "Day beds", 1200, 751],
  ["g4", "exam", "A white examination room", "Minor procedures", 1200, 674],
] as const;

const faq = [
  ["Can I walk in without booking?", "Yes. The desk gives you the next gap, but booked patients go first."],
  ["What if the doctor is running late?", "We message you as soon as the queue slips by more than fifteen minutes."],
  ["Can I ask for a woman doctor?", "Yes. You can filter the doctors list by a woman or a man."],
  ["Do you need my NID?", "No. A name and a phone number are enough."],
  ["Is this for emergencies?", "No. For severe chest pain, heavy bleeding or trouble breathing, call 999 now."],
];

export default async function Home() {
  await connection(); // Free times change by the day, so never built ahead.
  // The front page still opens when the database can't be reached. It just shows no doctors.
  const [doctors, specialties] = await Promise.all([publicDoctors(), publicSpecialties()]).catch((error) => {
    console.error("Home page without doctors:", error);
    return [[], []] as [Awaited<ReturnType<typeof publicDoctors>>, Awaited<ReturnType<typeof publicSpecialties>>];
  });
  const days = comingDays(todayKey());
  const rows = specialties.map((s) => {
    const fees = doctors.filter((d) => d.specialty.slug === s.slug).map((d) => d.fee);
    return { ...s, from: fees.length ? Math.min(...fees) : null, varies: new Set(fees).size > 1 };
  });
  const priced = rows.filter((r) => r.from !== null);
  // Six to meet, one from each specialty before anyone's colleague.
  const seen = new Set<string>();
  const first = doctors.filter((d) => !seen.has(d.specialty.slug) && !!seen.add(d.specialty.slug));
  const faces = [...first, ...doctors.filter((d) => !first.includes(d))].slice(0, 6);
  const now = openState();

  return (
    <HomeMotion>
      <section data-hero className="hero on-navy">
        <div className="glow" />
        <h1>
          {["The right", "doctor.", "This week."].map((line) => (
            <span key={line} className="ln"><i>{line}</i></span>
          ))}
        </h1>
        <Image className="who" src="/photos/d2.webp" width={831} height={1700} alt="A doctor in a white coat with a red stethoscope, smiling" priority sizes="(max-width: 680px) 90vw, 45vw" />
        <p className="sub">Specialists under one roof in Dhanmondi. See who is free, what it costs, and take your time.</p>
        <Form action="/doctors" className="find">
          <label>
            I need help with
            <select name="specialty">
              <option value="">Not sure yet</option>
              {specialties.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
            </select>
          </label>
          <label>
            Day
            <select name="day">
              <option value="">Any day</option>
              {days.map((key, i) => <option key={key} value={key}>{i ? dayLabel(key) : "Tomorrow"}</option>)}
            </select>
          </label>
          <button className="go-btn">Show free times</button>
        </Form>
      </section>

      <section className="say wrap">
        <p data-words>Finding a doctor shouldn’t mean asking three cousins, calling four numbers and losing a whole morning in a queue. Here you see the free times first, then the fee, then you walk in at your minute.</p>
      </section>

      <section className="film">
        <div className="frame">
          <Image src="/photos/desk.webp" alt="The bright front desk of the clinic" fill sizes="100vw" />
          <div className="shade" />
          <h2>
            {["One clinic.", "One front desk.", "Everyone in one place."].map((line) => (
              <span key={line} className="block">{line}</span>
            ))}
          </h2>
        </div>
      </section>

      {!!rows.length && (
        <section className="wrap spec">
          <h2 data-lines>What’s bothering you?</h2>
          <p className="lead">Pick the closest one. If you’re unsure, call the desk and they’ll point you to the right room.</p>
          <div className="rows">
            {rows.map((r) => (
              <Link key={r.slug} className="row" href={`/specialties/${r.slug}`}>
                <b>{r.name}</b>
                <span>{r.say}</span>
                <span>{r.from === null ? "" : `${r.varies ? "from " : ""}${taka(r.from)}`}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {!!faces.length && (
        <section className="docs">
          <div className="dhead wrap">
            <h2 data-lines>Meet the doctors</h2>
            <Button asChild variant="outline"><Link href="/doctors">See all doctors</Link></Button>
          </div>
          <div className="track" tabIndex={0} aria-label="Doctors, scroll sideways">
            {faces.map((d) => <DoctorCard key={d.slug} doctor={d} />)}
          </div>
        </section>
      )}

      <section id="how" className="how">
        <div className="wrap hgrid">
          <div className="steps">
            <h2 data-lines>Booked in about two minutes</h2>
            <ol>
              <li><h3>Choose a doctor and a time</h3><p>You only see times that are really free. If someone takes one first, it disappears.</p></li>
              <li><h3>Say who it’s for</h3><p>You, your child, your father. Pay online or at the desk.</p></li>
              <li><h3>Get your serial</h3><p>It’s on your screen the moment you book, and stays in your account.</p></li>
            </ol>
          </div>
          <div className="phone" aria-hidden>
            <div className="screen">
              <div className="pg p1">
                <b>Your doctor</b><span>Tomorrow</span>
                <div className="pics"><Image src="/photos/d2.webp" width={831} height={1700} alt="" sizes="220px" /></div>
                <div className="tm"><i>11:00</i><i className="on">11:20</i><i>11:40</i><i>12:00</i><i>12:20</i><i>12:40</i></div>
                <u>Continue</u>
              </div>
              <div className="pg p2">
                <b>Who is this visit for?</b><div className="opt on">Me</div><div className="opt">My father</div><div className="opt">My son</div>
                <b>How will you pay?</b><div className="opt on">bKash, Nagad or local card</div><div className="opt">International card</div><div className="opt">At the desk</div>
                <u>Hold this time</u>
              </div>
              <div className="pg p3">
                <span>Your serial</span><strong>06</strong><b>Your doctor</b><span>Tomorrow, 11:20</span><div className="perf" /><span>Please come ten minutes early.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="fees" className="wrap fees">
        <div>
          <h2 data-lines>The fee, before you book</h2>
          <p className="lead">One price per visit. No booking charge. See the same doctor again within 14 days and it’s half.</p>
        </div>
        {priced.length ? (
          <table>
            <thead><tr><th>Specialty</th><th>First visit</th><th>Again in 14 days</th></tr></thead>
            <tbody>
              {priced.map((r) => (
                <tr key={r.slug}>
                  <td><span>{r.name}</span></td>
                  <td><span>{r.varies ? "from " : ""}{taka(r.from!)}</span></td>
                  <td><span>{r.varies ? "from " : ""}{taka(r.from! / 2)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="lead">Fees are shown on each doctor’s page. Or call the desk on {clinic.phone}.</p>
        )}
      </section>

      <section className="pay on-navy">
        <div className="wrap pgrid">
          <div>
            <h2 data-lines>Pay the way you already do</h2>
            <p className="lead">Online now, or at the desk on the day. Your time is held either way.</p>
          </div>
          <div className="fan">
            <article className="pc c1"><h3>Cash or card at the desk</h3><p>Pay when you arrive.</p></article>
            <article className="pc c2"><h3>International cards</h3><p>Visa, Mastercard and Amex through Stripe. Useful when you’re booking for parents from abroad.</p></article>
            <article className="pc c3"><h3>bKash, Nagad, local cards</h3><p>Through SSLCommerz. The receipt stays in your account.</p></article>
          </div>
        </div>
      </section>

      <section className="family on-navy">
        <Image data-drift src="/photos/hands.webp" alt="Two people holding hands" width={1700} height={1133} sizes="100vw" />
        <div className="wrap">
          <h2>Look after your mother from another city</h2>
          <p data-reveal>Add your parents and children to one account. Book for them, pay for them, and keep each person’s visits separate.</p>
        </div>
      </section>

      <section className="wrap rx">
        <div className="paper" aria-label="A sample prescription">
          <header><b>Your doctor</b><span>Sample prescription</span></header>
          <p className="w"><b>Child, age 6</b></p>
          <p className="w">Cetirizine syrup, 5 ml at night, 5 days</p>
          <p className="w">Saline nose drops, twice a day</p>
          <p className="w">Plenty of water and rest</p>
          <p className="w">Come back in a week if the cough stays</p>
          <svg viewBox="0 0 220 70" aria-hidden><path d="M8 48C24 10 36 8 34 34S20 66 44 44 66 16 62 40s14 8 24-6 14-6 10 8 20 0 28-10 8 18 22 6 18-14 26-4 18 4 34-8" /></svg>
        </div>
        <div>
          <h2 data-lines>A prescription you can actually read</h2>
          <p className="lead">Typed, dated and saved in your account. Only you and your doctor can open it.</p>
        </div>
      </section>

      <section className="check">
        <div className="cimg"><Image src="/photos/scope.webp" alt="A doctor in a white coat holding a red stethoscope" fill sizes="(max-width: 1000px) 100vw, 50vw" /></div>
        <div className="ctext">
          <h2 data-lines>Checked by a person before you ever see them</h2>
          <ul>
            {[
              "We look up every doctor’s BMDC registration ourselves.",
              "We read the original certificates, then list only what they say.",
              "If a degree or number changes, the profile is checked again.",
            ].map((line) => (
              <li key={line}><svg viewBox="0 0 24 24" aria-hidden><path d="M4 13l5 5L20 6" /></svg><span>{line}</span></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap inside">
        <h2 data-lines>Come in, have a look</h2>
        <div className="mos">
          {rooms.map(([area, file, alt, caption, width, height]) => (
            <figure key={file} className={area}>
              <div className="ov"><Image src={`/photos/${file}.webp`} alt={alt} width={width} height={height} sizes="(max-width: 680px) 100vw, 55vw" /></div>
              <figcaption>{caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="time">
        <div className="wrap">
          <h2 data-lines>In and out in forty-five minutes</h2>
          <div className="rail">
            <div className="bar"><i /></div>
            <ol>
              {[["11:10", "Check in at the desk"], ["11:15", "Weight and blood pressure"], ["11:20", "Twenty minutes with your doctor"], ["11:45", "Prescription in your account"], ["11:55", "You’re on your way"]].map(([at, what]) => (
                <li key={at}><b>{at}</b><span>{what}</span></li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="wrap cancel">
        <div>
          <h2 data-lines>Plans change. Slide to see what you get back.</h2>
          <p className="lead">If the doctor cancels, you always get everything back.</p>
        </div>
        <Refund />
      </section>

      <section className="rev">
        <div className="wrap">
          <div className="stars" aria-hidden>
            {Array.from({ length: 5 }, (_, i) => (
              <svg key={i} viewBox="0 0 100 96"><path d="M50 3l14.5 30 32.5 4.5-23.7 22.9 5.8 32.6L50 77.5 20.9 93l5.8-32.6L3 37.5 35.5 33z" /></svg>
            ))}
          </div>
          <h2 data-lines>Only people who came can leave a review</h2>
          <p className="lead">After the visit you can rate it from your account. Low ratings stay up. This clinic is new, so the first reviews will appear here after the first visits.</p>
        </div>
      </section>

      <section className="wrap faq">
        <h2 data-lines>Before you ask the desk</h2>
        <div>
          {faq.map(([question, answer], i) => (
            <details key={question} open={!i}><summary>{question}</summary><p>{answer}</p></details>
          ))}
        </div>
      </section>

      <section className="find-us on-navy">
        <div className="wrap vgrid">
          <div>
            <h2 data-lines>House 12, Road 5,<br />Dhanmondi</h2>
            <p className="lead">Dhaka 1205.</p>
            <a className="tel" href={`tel:${clinic.phone.replace(/\s/g, "")}`}>{clinic.phone}</a>
          </div>
          <div>
            <p className="open">{now.open ? "Open now, until 9 pm" : "Closed right now"}</p>
            <Hours today={now.day} />
          </div>
        </div>
      </section>

      <section className="join">
        <div className="half l" />
        <div className="half r" />
        <div className="jt">
          <h2>Are you a doctor?</h2>
          <p>Set your own days and fee. We run the desk, the queue and the payments.</p>
          <Button asChild variant="sky"><Link href="/for-doctors">Apply to join</Link></Button>
        </div>
      </section>

      <section className="last on-navy">
        <h2>See you <span>this week.</span></h2>
        <Image src="/photos/d1.webp" alt="A doctor with folded arms" width={900} height={1194} sizes="60vw" />
        <Button asChild variant="sky" size="lg"><Link href="/doctors">Book a visit</Link></Button>
      </section>
    </HomeMotion>
  );
}
