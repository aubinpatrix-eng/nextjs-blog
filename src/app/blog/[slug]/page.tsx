import { ArticleFaq, AuthorBox, AuthorByline, KeyTakeaways, TableOfContents } from "@/app/_components/article-blocks";
import JsonLd from "@/app/_components/json-ld";
import NewsletterForm from "@/app/_components/newsletter-form";
import PostCard, { DateLabel } from "@/app/_components/post-card";
import { getAllPosts, getPostBySlug, postAlternates } from "@/lib/api";
import { href, isEn, UI } from "@/lib/i18n";
import { localPath } from "@/lib/paths";
import { markdownToHtmlWithToc } from "@/lib/markdownToHtml";
import { breadcrumbSchema, faqSchema, organizationId, personId, personSchema } from "@/lib/schema";
import { formatPrice, getAbout, getSite } from "@/lib/site";
import { getTag } from "@/lib/tags";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

type Params = {
  params: {
    slug: string;
  };
};

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export function generateMetadata({ params }: Params): Metadata {
  const post = getPostBySlug(params.slug);
  if (!post) {
    return {};
  }
  return {
    title: post.seoTitle || post.title,
    description: post.excerpt,
    alternates: postAlternates(post),
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
    },
  };
}

export default async function Article({ params }: Params) {
  const post = getPostBySlug(params.slug);
  if (!post) {
    notFound();
  }
  const site = getSite();
  const tag = getTag(post.tag);
  const about = getAbout();
  const { content, toc } = await markdownToHtmlWithToc(post.content);
  const faq = post.faq ?? [];
  if (faq.length > 0) toc.push({ id: "faq", text: UI.faq, level: 2 });
  // Articles are signed by the site author unless another author is set in Pages CMS.
  const authorName = post.author || about.name;
  const isSiteAuthor = authorName === about.name;
  const related = getAllPosts()
    .filter((other) => other.slug !== post.slug)
    .sort((a, b) => Number(b.tag === post.tag) - Number(a.tag === post.tag))
    .slice(0, 3);
  const url = `${site.url}/blog/${post.slug}`;
  const categoryPath = tag ? (isEn ? `/blog/category/${tag.slug}` : `/blog/categorie/${tag.slug}`) : "/blog";

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BlogPosting",
              "@id": `${url}#article`,
              headline: post.title,
              description: post.excerpt,
              ...(post.summary && { abstract: post.summary }),
              datePublished: post.date,
              dateModified: post.updated ?? post.date,
              inLanguage: UI.inLanguage,
              mainEntityOfPage: url,
              image: `${site.url}${post.coverImage ?? about.photo}`,
              ...(tag && { articleSection: tag.label }),
              wordCount: post.content.split(/\s+/).filter(Boolean).length,
              author: isSiteAuthor ? { "@id": personId(site) } : { "@type": "Person", name: authorName },
              publisher: { "@type": "Organization", "@id": organizationId(site), name: site.name, url: site.url },
            },
            ...(isSiteAuthor ? [personSchema(site, about)] : []),
            ...(faq.length > 0 ? [faqSchema(faq)] : []),
            breadcrumbSchema(site, [
              { name: UI.home, path: "" },
              { name: "Blog", path: "/blog" },
              ...(tag ? [{ name: tag.label, path: categoryPath }] : []),
              { name: post.title },
            ]),
          ],
        }}
      />

      <article>
        <header className="page-hero">
          <div className="wrap">
            <nav className="breadcrumb" aria-label={isEn ? "Breadcrumb" : "Fil d'Ariane"}>
              <ol>
                <li>
                  <Link href="/">{UI.home}</Link>
                </li>
                <li>
                  <Link href="/blog">Blog</Link>
                </li>
                {tag && (
                  <li>
                    <Link href={categoryPath}>{tag.label}</Link>
                  </li>
                )}
              </ol>
            </nav>
            <h1 className="h-page">{post.title}</h1>
            <p className="lede">{post.excerpt}</p>
            <div className="article-meta">
              <DateLabel date={post.date} />
              <span>
                {post.readingTime} {isEn ? "min read" : "min de lecture"}
              </span>
              {!isSiteAuthor && (
                <span>
                  {isEn ? "By" : "Par"} {authorName}
                </span>
              )}
            </div>
            {isSiteAuthor && (
              <AuthorByline about={about} updated={post.updated && post.updated !== post.date ? post.updated : undefined} />
            )}
            {post.coverImage && (
              <Image
                src={post.coverImage}
                alt={post.coverImageAlt ?? ""}
                width={1600}
                height={900}
                sizes="(max-width: 1120px) 100vw, 1064px"
                className="article-cover"
              />
            )}
          </div>
        </header>

        <section className="last" style={{ paddingTop: 0 }}>
          <div className="wrap">
            {post.summary && <KeyTakeaways summary={post.summary} />}
            {toc.length > 1 && <TableOfContents toc={toc} />}
            <div className="prose" dangerouslySetInnerHTML={{ __html: content }} />
            {faq.length > 0 && <ArticleFaq faq={faq} />}
            <NewsletterForm source={post.slug} />
            <aside className="article-cta">
              <h2>{isEn ? "Prepare for ATHX with a plan built on your PRs" : "Préparez l'ATHX avec un plan calculé sur vos PR"}</h2>
              <p>
                {isEn
                  ? `12 weeks of strength, endurance and Metcon X simulations. One-off payment of ${formatPrice(site.price)}. Program written in French.`
                  : `12 semaines de force, d'endurance et de simulation Metcon X. Paiement unique de ${formatPrice(site.price)}.`}
              </p>
              <div className="hero-ctas">
                <Link href="/#cta" className="btn btn-signal">
                  {isEn ? "Get my program" : "Obtenir mon programme"}
                </Link>
                <Link href={localPath("/semaine-athx-gratuite")} className="btn btn-ghost">
                  {isEn ? "Try 1 free week" : "Tester 1 semaine gratuite"}
                </Link>
              </div>
            </aside>
            {isSiteAuthor && <AuthorBox about={about} />}
          </div>
        </section>
      </article>

      {related.length > 0 && (
        <section className="related">
          <div className="wrap">
            <h2 className="h-sec h-small">{isEn ? "Read next" : "À lire aussi"}</h2>
            <div className="blog-grid">
              {related.map((other) => (
                <PostCard key={other.slug} post={other} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
