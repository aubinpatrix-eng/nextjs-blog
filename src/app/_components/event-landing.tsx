import { ArticleFaq, AuthorBox, AuthorByline, KeyTakeaways, TableOfContents } from "@/app/_components/article-blocks";
import Testimonials from "@/app/_components/testimonials";
import JsonLd from "@/app/_components/json-ld";
import NewsletterForm from "@/app/_components/newsletter-form";
import PrCalculator from "@/app/_components/pr-calculator";
import { getAllEvents, type AthxEvent } from "@/lib/events";
import { isEn, LANG_TAG, LOCALE, UI } from "@/lib/i18n";
import { markdownToHtmlWithToc, splitAtMiddleHeading } from "@/lib/markdownToHtml";
import { localPath } from "@/lib/paths";
import { breadcrumbSchema, faqSchema, organizationId, personId, personSchema } from "@/lib/schema";
import { formatPrice, getAbout, getHome, getSite } from "@/lib/site";
import Image from "next/image";
import Link from "next/link";

function formatDay(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString(LANG_TAG[LOCALE], { day: "numeric", month: "long", year: "numeric" });
}

const COPY = isEn
  ? {
      breadcrumb: "Breadcrumb",
      dates: "Dates",
      venue: "Venue",
      prepStart: "Suggested prep start",
      categories: "Categories",
      categoriesValue: "Lite, ATHX, Pro · solo or pairs",
      getProgram: "Get my program",
      readGuide: "Read the guide",
      note: "12 weeks · built on your PRs",
      goal: (city: string) => `Goal: ATHX ${city}`,
      ready: (city: string) => `Arrive ready for ATHX ${city}.`,
      ctaText: (start: string) =>
        `12 weeks of strength, endurance and Metcon X simulations, with loads based on your PRs. Suggested start: ${start}. Program written in French.`,
      access: "Get my program",
      notDecided: "Not sure yet?",
      tryFree: "Try a free week as a PDF",
      nlTitle: (city: string) => `Prepare for ATHX ${city} with us`,
      nlText: (city: string) =>
        `One email a week until race day: sessions, tips and date reminders for ATHX ${city}. Unsubscribe in one click.`,
      seeProgram: "See my program →",
      enterPrs: "Enter your PRs,",
      prepare: (city: string) => `prepare for ATHX ${city}`,
      othersLabel: "Other ATHX events in France",
      othersTitle: "The other events in France",
      seeGuide: "See the guide",
    }
  : {
      breadcrumb: "Fil d'Ariane",
      dates: "Dates",
      venue: "Lieu",
      prepStart: "Début de prépa conseillé",
      categories: "Catégories",
      categoriesValue: "Lite, ATHX, Pro · solo ou binôme",
      getProgram: "Obtenir mon programme",
      readGuide: "Lire le guide",
      note: "12 semaines · calculé sur vos PR",
      goal: (city: string) => `Objectif ATHX ${city}`,
      ready: (city: string) => `Arrivez prêt pour ATHX ${city}.`,
      ctaText: (start: string) =>
        `12 semaines de force, d'endurance et de simulations Metcon X, avec des charges calculées sur vos PR. Démarrage conseillé le ${start}.`,
      access: "Accéder à mon programme",
      notDecided: "Pas encore décidé ?",
      tryFree: "Testez une semaine gratuite en PDF",
      nlTitle: (city: string) => `Préparez l'ATHX ${city} avec nous`,
      nlText: (city: string) =>
        `Un e-mail par semaine jusqu'au jour J : séances, conseils et rappels de dates pour l'ATHX ${city}. Désinscription en un clic.`,
      seeProgram: "Voir mon programme →",
      enterPrs: "Entrez vos PR,",
      prepare: (city: string) => `préparez ATHX ${city}`,
      othersLabel: "Autres étapes ATHX en France",
      othersTitle: "Les autres étapes en France",
      seeGuide: "Voir le guide",
    };

export default async function EventLanding({ event }: { event: AthxEvent }) {
  const site = getSite();
  const home = getHome();
  const about = getAbout();
  const priceLabel = formatPrice(site.price);
  const { content, toc } = await markdownToHtmlWithToc(event.content);
  const [firstHalf, secondHalf] = splitAtMiddleHeading(content);
  const faq = event.faq ?? [];
  if (faq.length > 0) toc.push({ id: "faq", text: UI.faq, level: 2 });
  const others = getAllEvents().filter((other) => other.slug !== event.slug);
  const url = `${site.url}/${event.slug}`;

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Article",
              "@id": `${url}#article`,
              headline: event.title,
              description: event.excerpt,
              ...(event.summary && { abstract: event.summary }),
              datePublished: "2026-09-26",
              dateModified: event.updated ?? "2026-09-26",
              inLanguage: UI.inLanguage,
              mainEntityOfPage: url,
              image: `${site.url}${event.heroImage ?? about.photo}`,
              about: { "@type": "Thing", name: `ATHX ${event.city} ${event.startDate.slice(0, 4)}` },
              author: { "@id": personId(site) },
              publisher: { "@type": "Organization", "@id": organizationId(site), name: site.name, url: site.url },
              mentions: { "@id": `${site.url}/#course` },
            },
            personSchema(site, about),
            ...(faq.length > 0 ? [faqSchema(faq)] : []),
            breadcrumbSchema(site, [{ name: UI.home, path: "" }, { name: event.menuLabel }]),
          ],
        }}
      />

      <section className={`hero${event.heroImage ? " hero-photo" : ""}`}>
        {event.heroImage && (
          <div className="hero-bg">
            <Image src={event.heroImage} alt={event.heroImageAlt ?? ""} fill priority sizes="(max-width: 860px) 100vw, 52vw" />
          </div>
        )}
        <div className="wrap hero-grid">
          <div>
            <nav className="breadcrumb" aria-label={COPY.breadcrumb}>
              <ol>
                <li>
                  <Link href="/">{UI.home}</Link>
                </li>
                <li>{event.menuLabel}</li>
              </ol>
            </nav>
            <div className="kicker">{event.kicker}</div>
            <h1 className="h-hero event-title">{event.heading || event.title}</h1>
            <p className="lede">{event.excerpt}</p>
            <AuthorByline about={about} updated={event.updated} />
            <dl className="event-facts">
              <div>
                <dt>{COPY.dates}</dt>
                <dd>{event.dates}</dd>
              </div>
              <div>
                <dt>{COPY.venue}</dt>
                <dd>{event.venue}</dd>
              </div>
              <div>
                <dt>{COPY.prepStart}</dt>
                <dd>{formatDay(event.prepStart)}</dd>
              </div>
              <div>
                <dt>{COPY.categories}</dt>
                <dd>{COPY.categoriesValue}</dd>
              </div>
            </dl>
            <div className="hero-ctas">
              <a href="#cta" className="btn btn-signal">
                {COPY.getProgram}
              </a>
              <a href={toc[0] ? `#${toc[0].id}` : "#contenu"} className="btn btn-ghost">
                {COPY.readGuide}
              </a>
            </div>
          </div>
          <div className="hero-card price-badge">
            <div className="price">{priceLabel}</div>
            <p className="note">{COPY.note}</p>
          </div>
        </div>
      </section>

      <section id="contenu">
        <div className="wrap">
          {event.summary && <KeyTakeaways summary={event.summary} />}
          {toc.length > 1 && <TableOfContents toc={toc} />}
          <div className="prose" dangerouslySetInnerHTML={{ __html: firstHalf }} />
          {secondHalf && (
            <>
              <aside className={`event-cta${event.ctaImage ? " event-cta-photo" : ""}`}>
                {event.ctaImage && (
                  <Image src={event.ctaImage} alt={event.ctaImageAlt ?? ""} fill sizes="(max-width: 760px) 100vw, 720px" />
                )}
                <div className="event-cta-body">
                  <div className="kicker">{COPY.goal(event.city)}</div>
                  <h2>{COPY.ready(event.city)}</h2>
                  <p>{COPY.ctaText(formatDay(event.prepStart))}</p>
                  <a href="#cta" className="btn btn-signal">
                    {COPY.access} — {priceLabel}
                  </a>
                  <p className="free-link">
                    {COPY.notDecided} <Link href={localPath("/semaine-athx-gratuite")}>{COPY.tryFree}</Link>
                  </p>
                </div>
              </aside>
              <div className="prose" dangerouslySetInnerHTML={{ __html: secondHalf }} />
            </>
          )}
          {faq.length > 0 && <ArticleFaq faq={faq} />}
          <NewsletterForm
            source={event.slug}
            title={COPY.nlTitle(event.city)}
            text={COPY.nlText(event.city)}
          />
        </div>
      </section>

      {home.personas && home.personas.items.length > 0 && (
        <section className="personas">
          <div className="wrap">
            <div className="sec-head">
              <h2 className="h-sec pre-line">{home.personas.title}</h2>
              <p className="lede">{home.personas.lede}</p>
            </div>
            <div className="persona-grid">
              {home.personas.items.map((persona) => (
                <a href="#cta" className="persona" key={persona.title}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={persona.image} alt={persona.imageAlt ?? ""} loading="lazy" width={800} height={1067} />
                  <div className="persona-body">
                    <div className="post-tag">{persona.label}</div>
                    <h3>{persona.title}</h3>
                    <p>{persona.text}</p>
                    <span className="persona-cta">{COPY.seeProgram}</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      <Testimonials />

      <section className="cta-section" id="cta">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="h-sec">
              {COPY.enterPrs}
              <br />
              {COPY.prepare(event.city)}
            </h2>
            <p className="lede">{home.cta.lede}</p>
          </div>
          <PrCalculator
            buyUrl={site.buyUrl}
            priceLabel={priceLabel}
            comparePriceLabel={site.comparePrice ? formatPrice(site.comparePrice) : null}
          />
        </div>
      </section>

      <section className="last">
        <div className="wrap">
          <AuthorBox about={about} />
          {others.length > 0 && (
            <nav className="event-others" aria-label={COPY.othersLabel}>
              <h2 className="h-sec h-small">{COPY.othersTitle}</h2>
              <div className="event-others-grid">
                {others.map((other) => (
                  <Link key={other.slug} href={`/${other.slug}`} className="event-other">
                    <span className="post-tag">{other.dates}</span>
                    <strong>{other.menuLabel}</strong>
                    <span className="post-read">{COPY.seeGuide}</span>
                  </Link>
                ))}
              </div>
            </nav>
          )}
        </div>
      </section>
    </main>
  );
}
