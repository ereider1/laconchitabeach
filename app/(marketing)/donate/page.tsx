import Image from "next/image";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export default function DonatePage() {
  return (
    <div className="site-frame">
      <SiteHeader />
      <main>
        <section className="subpage-hero">
          <div>
            <p className="eyebrow text-white/75">Neighbors helping neighbors</p>
            <h1 className="mt-3 text-4xl font-bold uppercase tracking-[-0.05em] sm:text-6xl">
              Donate
            </h1>
          </div>
        </section>
        <article className="content-card relative max-w-4xl px-7 py-10 sm:px-12 sm:py-14">
          <div className="grid gap-8 sm:grid-cols-[1fr_auto] sm:items-start">
            <div>
              <p className="text-base leading-8 text-ink/70 sm:text-lg">
                Hello neighbors and friends,
              </p>
              <p className="mt-4 text-base leading-8 text-ink/70 sm:text-lg">
                I want to wish you all a safe and spirited holiday!
              </p>
              <p className="mt-4 text-base leading-8 text-ink/70 sm:text-lg">
                As you consider your year-end giving, we humbly ask that you include the La
                Conchita Community Organization (LCCO) in your plans. Even a small gift helps
                cover the activities and overhead expenses that keep our community running. The
                LCCO is a 501(c)(3) non-profit, so your donation is fully tax-deductible.
              </p>
            </div>
            <figure className="mx-auto w-full max-w-[220px] rounded-2xl border border-marina/10 bg-white p-3 shadow-sm sm:mx-0">
              <Image
                src="/laconchita_qr_transparent.png"
                alt="QR code for La Conchita"
                width={1460}
                height={1460}
                className="h-auto w-full"
              />
              <figcaption className="mt-2 text-center text-xs font-semibold uppercase tracking-[0.12em] text-ink/55">
                La Conchita QR code
              </figcaption>
            </figure>
          </div>

          <section className="mt-8 border-t border-marina/10 pt-7">
            <h2 className="text-xl font-bold tracking-[-0.03em] text-marina">How to give</h2>
            <p className="mt-3 leading-7 text-ink/70">
              Scan the QR code,{" "}
               or send us an{" "}
              <a
                href="mailto:admin@laconchitabeach.com"
                className="font-semibold text-marina underline decoration-marina/40 underline-offset-4 hover:decoration-marina"
              >
                email
              </a>
              . We can accept a check or digital transfer, and a donation receipt will be
              generated for your tax records.
            </p>
          </section>

          <section className="mt-8 border-t border-marina/10 pt-7">
            <h2 className="text-xl font-bold tracking-[-0.03em] text-marina">
              Why your support matters
            </h2>
            <p className="mt-3 leading-7 text-ink/70">
              The LCCO exists to be a single point of contact for organizing and representing our
              beautiful and unique community. Our remote location on the coast gives us a special
              amount of autonomy and solitude, but it also leaves us largely on our own. Since the
              2005 debris flow, the LCCO has represented La Conchita to much larger neighbors like
              Ventura County, Caltrans, and Union Pacific Railroad, while mixing business and
              pleasure to unify our community.
            </p>
          </section>

          <section className="mt-8 border-t border-marina/10 pt-7">
            <h2 className="text-xl font-bold tracking-[-0.03em] text-marina">
              What we accomplished this year
            </h2>
            <p className="mt-3 leading-7 text-ink/70">
              It has been a very positive year for La Conchita:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-6 leading-7 text-ink/70 marker:text-ocean">
              <li>
                Several neighbors worked hard to defend our town against an attempt to designate
                it a permanent evacuation zone.
              </li>
              <li>The annual sale and BBQ was, as always, great fun.</li>
              <li>Our annual beach clean-up took place on July 5.</li>
              <li>
                The Town debris collection and the Fall Pot Luck that followed, hosted at a new
                neighbor&apos;s home, was a blast.
              </li>
              <li>
                The Spark of Love toy drive wrapped up the year with a large pile of goodies for
                Fire Station 25 and the deserving children whose holidays will be a little
                brighter as a result.
              </li>
            </ul>
            <p className="mt-4 leading-7 text-ink/70">
              We also can&apos;t forget the generous effort that goes into keeping the beach
              tunnel clean, the weeds out front under control, and our emergency preparedness
              supplies and pod ready to go. Thank you to all our LCCO volunteers and neighbors who
              make this possible.
            </p>
          </section>

          <section className="mt-8 border-t border-marina/10 pt-7">
            <h2 className="text-xl font-bold tracking-[-0.03em] text-marina">
              Other ways to help
            </h2>
            <p className="mt-3 leading-7 text-ink/70">
              If a financial gift isn&apos;t your thing, there are other ways to support us:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-6 leading-7 text-ink/70 marker:text-ocean">
              <li>
                <strong className="text-ink">Volunteer: </strong> We&apos;re always looking to add
                people to our many committees, and even the smallest amount of time helps keep us
                moving in the right direction.
              </li>
              <li>
                <strong className="text-ink">Speak up: </strong> Share your comments through the
                website or at the town meeting, held before the spring BBQ and Fall Pot Luck.
              </li>
              <li>
                <strong className="text-ink">Participate: </strong> If nothing else, join us so we
                can all get to know each other and keep the small beach town vibe we all love.
              </li>
            </ul>
          </section>

          <section className="mt-8 border-t border-marina/10 pt-7">
            <p className="leading-7 text-ink/70">
              Thank you again for your support and for keeping La Conchita the amazingly
              interesting community we have always been.
            </p>
            <p className="mt-5 font-bold text-marina">Happy Holidays,</p>
            <p className="mt-3 leading-7 text-ink/70">
              Jerry Nesnadny
              <br />
              Director, LCCO
              <br />
              <a
                href="tel:8058361233"
                className="font-semibold text-marina underline decoration-marina/40 underline-offset-4 hover:decoration-marina"
              >
                805-836-1233
              </a>
              <br />
              <a
                href="mailto:admin@laconchitabeach.com"
                className="font-semibold text-marina underline decoration-marina/40 underline-offset-4 hover:decoration-marina"
              >
                admin@laconchitabeach.com
              </a>
            </p>
          </section>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
