import JsonLd from "@/app/_components/json-ld";
import RankEstimator from "@/app/_components/rank-estimator";
import { href, isEn, staticAlternates, UI } from "@/lib/i18n";
import { localPath } from "@/lib/paths";
import { breadcrumbSchema, faqSchema } from "@/lib/schema";
import { getRankSets } from "@/lib/scores";
import { formatPrice, getSite } from "@/lib/site";
import { Metadata } from "next";
import Link from "next/link";

const COPY = isEn
  ? {
      title: "ATHX rank estimator (2026 results)",
      name: "ATHX rank estimator",
      description:
        "Enter your lifts, your endurance distance and your Metcon X time: see where you would have finished at ATHX 2026 in France, zone by zone and overall.",
      kicker: "Free tool · Real 2026 results",
      faq: [
        {
          question: "How is the ATHX overall ranking calculated?",
          answer:
            "Each athlete gets a place in each of the three scored zones (Strength, Endurance, Metcon X). The three places are added up, and the athlete with the fewest points wins. Being consistent across all three zones beats being excellent in only one.",
        },
        {
          question: "Where does the data come from?",
          answer:
            "From the public ATHX Games leaderboard for Paris and Marseille 2026, individual ATHX category: 115 women and 280 men. No athlete names are used: only places and scores.",
        },
        {
          question: "I've never done ATHX: how do I fill in the estimator?",
          answer:
            "For the Strength zone, enter your 1RMs: the estimator converts them into the 2026 format (1RM strict press, 3RM squat, 5RM deadlift). For endurance, do a home test: 22 minutes alternating running and rowing, and note the total distance. Leave Metcon X empty if you don't have a 2026 time.",
        },
        {
          question: "Is the estimate valid for the 2027 season?",
          answer:
            "It gives a good idea of your level against the field, but not an exact place: in 2027, the Strength zone becomes a 1RM shoulder-to-overhead, 2RM squat and 3RM deadlift, the Endurance zone a 3 km run then the SkiErg, and Metcon X changes. The overall logic (sum of the three places) stays the same.",
        },
      ],
      howTitle: "How the estimator works",
      ctaTitle: "Move up the ranking.",
      ctaText: (price: string) =>
        `12 weeks of ATHX training built on your PRs, to close the gap in your weakest zone. One-off payment of ${price}. Program written in French.`,
      cta: "Get my program",
    }
  : {
      title: "Estimateur de classement ATHX (scores 2026)",
      name: "Estimateur de classement ATHX",
      description:
        "Entrez vos charges, votre distance en endurance et votre temps au Metcon X : découvrez où vous vous seriez classé à l'ATHX 2026 en France, zone par zone et au général.",
      kicker: "Outil gratuit · Vrais résultats 2026",
      faq: [
        {
          question: "Comment est calculé le classement général de l'ATHX ?",
          answer:
            "Chaque athlète reçoit une place dans chacune des trois zones notées (Strength, Endurance, Metcon X). Les trois places s'additionnent, et le plus petit total l'emporte. Être régulier sur les trois zones vaut mieux qu'exceller dans une seule.",
        },
        {
          question: "D'où viennent les données ?",
          answer:
            "Du classement public d'ATHX Games pour Paris et Marseille 2026, catégorie ATHX en individuel : 115 femmes et 280 hommes. Aucun nom d'athlète n'est repris : seulement les places et les scores.",
        },
        {
          question: "Je n'ai jamais fait d'ATHX : comment remplir l'estimateur ?",
          answer:
            "Pour la Strength zone, entrez vos 1RM : l'estimateur les convertit au format 2026 (1RM développé strict, 3RM squat, 5RM soulevé de terre). Pour l'endurance, faites un test maison : 22 minutes en alternant course et rameur, et notez la distance totale. Laissez le Metcon X vide si vous n'avez pas de temps 2026.",
        },
        {
          question: "L'estimation est-elle valable pour la saison 2027 ?",
          answer:
            "Elle donne une bonne idée de votre niveau face aux participants, mais pas une place exacte : en 2027, la Strength zone passe à 1RM shoulder-to-overhead, 2RM squat et 3RM soulevé de terre, l'Endurance zone à 3 km de course puis SkiErg, et le Metcon X change. La logique du classement (somme des trois places) reste la même.",
        },
      ],
      howTitle: "Comment fonctionne l'estimateur",
      ctaTitle: "Gagnez des places.",
      ctaText: (price: string) =>
        `12 semaines de préparation ATHX calculées sur vos PR, pour combler votre zone la plus faible. Paiement unique de ${price}.`,
      cta: "Obtenir mon programme",
    };

const faq = COPY.faq;

export const metadata: Metadata = {
  title: COPY.title,
  description: COPY.description,
  alternates: staticAlternates("/estimateur-classement-athx"),
};

function HowItWorks({ links }: { links: Record<string, string> }) {
  if (isEn) {
    return (
      <>
        <h2>{COPY.howTitle}</h2>
        <p>
          At ATHX, the overall ranking is <strong>the sum of your places in the three scored zones</strong>. Finishing 20th
          in all three (60 points) beats finishing 1st in strength and 80th in endurance (81 points or more). The estimator
          places each of your scores among the real 2026 results, then adds up the places as the official leaderboard does.
          More details in <Link href={links.ranking}>how the ATHX ranking is calculated</Link>.
        </p>
        <ul>
          <li>
            <strong>Strength zone</strong>: in 2026, 1RM strict press, 3RM squat and 5RM deadlift. From your 1RMs, the 3RM
            and 5RM are estimated with the same formulas as our <Link href={links.oneRm}>1RM calculator</Link>.
          </li>
          <li>
            <strong>Endurance zone</strong>: in 2026, the total distance run and rowed in 22 minutes.
          </li>
          <li>
            <strong>Metcon X</strong>: your 2026 time.
          </li>
        </ul>
        <p>
          The result tells you <strong>which zone costs you the most places</strong>: that's where your preparation will pay
          off the most. The scores for each level are on the <Link href={links.results}>ATHX 2026 results</Link> page, and
          the 2027 format in our guide to the <Link href={links.workouts}>ATHX 2027 workouts</Link>.
        </p>
      </>
    );
  }
  return (
    <>
      <h2>{COPY.howTitle}</h2>
      <p>
        À l&apos;ATHX, le classement général est <strong>la somme de vos places dans les trois zones notées</strong>. Finir
        20ᵉ partout (60 points) vaut mieux que finir 1ᵉʳ en force et 80ᵉ en endurance (81 points ou plus). L&apos;estimateur
        place chacun de vos scores parmi les vrais résultats 2026, puis additionne les places comme le classement officiel.
        Le détail dans <Link href={links.ranking}>comment est calculé le classement ATHX</Link>.
      </p>
      <ul>
        <li>
          <strong>Strength zone</strong> : en 2026, 1RM développé strict, 3RM squat et 5RM soulevé de terre. Depuis vos 1RM,
          les 3RM et 5RM sont estimés avec les mêmes formules que notre <Link href={links.oneRm}>calculateur 1RM</Link>.
        </li>
        <li>
          <strong>Endurance zone</strong> : en 2026, la distance totale courue et ramée en 22 minutes.
        </li>
        <li>
          <strong>Metcon X</strong> : votre temps 2026.
        </li>
      </ul>
      <p>
        Le résultat vous montre <strong>la zone qui vous coûte le plus de places</strong> : c&apos;est là que votre
        préparation rapportera le plus. Les scores de chaque palier sont sur la page{" "}
        <Link href={links.results}>résultats ATHX 2026</Link>, et le format 2027 dans notre guide des{" "}
        <Link href={links.workouts}>workouts ATHX 2027</Link>.
      </p>
    </>
  );
}

export default function RankEstimatorPage() {
  const site = getSite();
  const path = href("/estimateur-classement-athx");
  const guides = {
    strength: localPath("/workouts-athx-2027/strength-zone"),
    endurance: localPath("/workouts-athx-2027/endurance-zone"),
    metcon: localPath("/workouts-athx-2027/metcon-x"),
  };
  const links = {
    oneRm: href("/calculateur-1rm"),
    results: href("/scores-athx"),
    workouts: localPath("/workouts-athx-2027"),
    ranking: localPath("/blog/calcul-classement-athx"),
  };

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebApplication",
              name: COPY.name,
              url: `${site.url}${path}`,
              description: COPY.description,
              applicationCategory: "HealthApplication",
              operatingSystem: isEn ? "All" : "Tous",
              inLanguage: UI.inLanguage,
              offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
            },
            faqSchema(faq),
            breadcrumbSchema(site, [{ name: UI.home, path: "" }, { name: COPY.name }]),
          ],
        }}
      />

      <section className="page-hero" style={{ borderBottom: "none" }}>
        <div className="wrap">
          <div className="kicker">{COPY.kicker}</div>
          <h1 className="h-page">{COPY.name}</h1>
          <p className="lede">{COPY.description}</p>
        </div>
      </section>

      <section className="cta-section">
        <div className="wrap">
          <RankEstimator sets={getRankSets()} guides={guides} />
        </div>
      </section>

      <section id="methode">
        <div className="wrap prose">
          <HowItWorks links={links} />
        </div>
      </section>

      <section id="faq">
        <div className="wrap">
          <h2 className="h-sec" style={{ marginBottom: 40 }}>
            {UI.faq}
          </h2>
          {faq.map((item, index) => (
            <details className="faq-item" key={item.question} open={index === 0}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="last">
        <div className="wrap center">
          <h2 className="h-sec">{COPY.ctaTitle}</h2>
          <p className="mute" style={{ margin: "14px auto 0" }}>
            {COPY.ctaText(formatPrice(site.price))}
          </p>
          <Link href="/#cta" className="btn btn-signal">
            {COPY.cta}
          </Link>
        </div>
      </section>
    </main>
  );
}
