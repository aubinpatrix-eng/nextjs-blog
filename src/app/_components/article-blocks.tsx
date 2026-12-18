import { href, isEn } from "@/lib/i18n";
import { localPath } from "@/lib/paths";
import type { TocEntry } from "@/lib/markdownToHtml";
import type { About } from "@/lib/site";
import Link from "next/link";

export function KeyTakeaways({ summary }: { summary: string }) {
  return (
    <aside className="article-box takeaway">
      <h2>{isEn ? "Key takeaways" : "Ce qu'il faut retenir"}</h2>
      <p>{summary}</p>
    </aside>
  );
}

export function TableOfContents({ toc, headingLevel = 2 }: { toc: TocEntry[]; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 3 ? "h3" : "h2";
  return (
    <nav className="article-box toc" aria-label={isEn ? "Contents" : "Sommaire"}>
      <Heading>{isEn ? "Contents" : "Sommaire"}</Heading>
      <ol>
        {toc.map((entry) => (
          <li key={entry.id} className={`toc-h${entry.level}`}>
            <a href={`#${entry.id}`}>{entry.text}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function ArticleFaq({ faq }: { faq: { question: string; answer: string }[] }) {
  return (
    <section className="article-faq" aria-labelledby="faq">
      <h2 id="faq">{isEn ? "Frequently asked questions" : "Questions fréquentes"}</h2>
      {faq.map((item, index) => (
        <details className="faq-item" key={item.question} open={index === 0}>
          <summary>{item.question}</summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </section>
  );
}

// Short signature under the page title: photo, name and the credential that makes the author worth reading.
export function AuthorByline({ about, updated }: { about: About; updated?: string | Date }) {
  // Front matter dates can arrive as Date objects (YAML) or strings.
  const iso = updated ? (updated instanceof Date ? updated.toISOString() : String(updated)).slice(0, 10) : undefined;
  return (
    <div className="author-byline">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={about.avatar || about.photo} alt="" width={40} height={40} />
      <div>
        <span>
          {isEn ? "By" : "Par"} <Link href={href("/qui-suis-je")}>{about.name}</Link>
        </span>
        {about.headline && <span className="author-byline-cred">{about.headline}</span>}
        {iso && (
          <span className="author-byline-cred">
            {isEn ? "Updated" : "Mis à jour le"}{" "}
            <time dateTime={iso}>
              {new Date(iso).toLocaleDateString(isEn ? "en-GB" : "fr-FR", { day: "numeric", month: "long", year: "numeric" })}
            </time>
          </span>
        )}
      </div>
    </div>
  );
}

export function AuthorBox({ about }: { about: About }) {
  const raceReport = localPath("/blog/retour-experience-athx-paris-2026");
  return (
    <aside className="author-box" aria-label={isEn ? "Author" : "Auteur"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={about.avatar || about.photo} alt={about.name} width={160} height={160} loading="lazy" />
      <div>
        <div className="author-label">{isEn ? "Written by" : "Écrit par"}</div>
        <Link href={href("/qui-suis-je")} className="author-name">
          {about.name}
        </Link>
        {about.headline && <div className="author-cred">{about.headline}</div>}
        <p>{about.bio}</p>
        <div className="author-links">
          <Link href={href("/qui-suis-je")} className="post-read">
            {isEn ? "My story" : "Mon parcours"}
          </Link>
          <Link href={raceReport} className="post-read">
            {isEn ? "My ATHX Paris race report" : "Mon retour d'expérience ATHX Paris"}
          </Link>
        </div>
      </div>
    </aside>
  );
}
