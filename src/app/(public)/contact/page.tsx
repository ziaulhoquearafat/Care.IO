import type { Metadata } from "next";
import { connection } from "next/server";
import { Motion } from "@/components/motion";
import { Hours } from "@/components/site/hours";
import { clinic, openState } from "@/lib/clinic";
import "./contact.css";

export const metadata: Metadata = { title: "Contact", description: `Call ${clinic.phone} or walk in. ${clinic.address}.` };

export default async function ContactPage() {
  await connection(); // "Open now" depends on the minute.
  const now = openState();
  return (
    <Motion className="contact">
      <section data-hero className="reach on-navy">
        <div className="wrap">
          <div>
            <h1 data-rise>Call<br />or walk in.</h1>
            <a data-rise className="tel" href={`tel:${clinic.phone.replace(/\s/g, "")}`}>{clinic.phone}</a>
            <p data-rise>{now.open ? "Open now, until 9 pm." : "Closed right now."}</p>
            <dl data-rise>
              <div><dt>Address</dt><dd>{clinic.address}</dd></div>
            </dl>
          </div>
          <figure data-rise className="map">
            <svg viewBox="0 0 640 600" role="img" aria-label="Sketch: from Mirpur Road turn into Road 5. The clinic is on the left, before the lake.">
              <path className="blocks" d="M40 40h190v150H40zM270 40h210v150H270zM40 290h150v120H40zM270 290h210v120H270zM40 450h190v110H40zM270 450h210v110H270z" />
              <path className="lake" d="M-10 214c44-26 60 14 88 4s22-40 52-34 18 50-4 66-60 10-84 22-34 12-52 8z" />
              <path className="road" d="M532-10v620M-10 240h650M250-10v620M-10 430h540" />
              <path className="dash" d="M532-10v620" />
              <path className="route" d="M532 590V240H352" />
              <g className="pin">
                <path d="M340 232c-28-34-44-54-44-78a44 44 0 0 1 88 0c0 24-16 44-44 78z" />
                <circle cx="340" cy="153" r="15" />
              </g>
              <text x="560" y="120" transform="rotate(90 560 120)">Mirpur Road</text>
              <text x="402" y="270">Road 5</text>
              <text x="36" y="232">Lake</text>
            </svg>
            <figcaption>
              A sketch, not to scale.{" "}
              <a href="https://www.google.com/maps/search/?api=1&query=Road+5+Dhanmondi+Dhaka" target="_blank" rel="noopener">Open Road 5 in Google Maps</a>
            </figcaption>
          </figure>
        </div>
      </section>
      <section className="wrap open-hours">
        <div>
          <h2 data-lines>When we’re open</h2>
          <p>Call the desk about a visit, a payment or finding the right doctor. For an emergency, call 999.</p>
        </div>
        <Hours today={now.day} />
      </section>
    </Motion>
  );
}
