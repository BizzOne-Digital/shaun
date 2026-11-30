import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { articles, getArticle, getRelatedArticles } from "@/data/articles";
import { siteConfig } from "@/config/siteConfig";
import { ShowArtwork } from "@/components/ui/ShowArtwork";
import { ShareButtons } from "@/components/news/ShareButtons";
import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ArticleContent } from "@/components/news/ArticleContent";

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return { title: "Article Not Found" };
  const description = article.seoDescription ?? article.excerpt;
  return {
    title: article.seoTitle ? { absolute: article.seoTitle } : article.title,
    description,
    keywords: article.keywords,
    authors: article.author ? [{ name: article.author }] : undefined,
    alternates: { canonical: `${siteConfig.url}/news/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.seoTitle ?? article.title,
      description,
      publishedTime: article.date,
      images: article.image ? [{ url: article.image, alt: article.imageAlt ?? article.title }] : undefined,
    },
  };
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const related = getRelatedArticles(article.slug);
  const url = `${siteConfig.url}/news/${article.slug}`;

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.seoTitle ?? article.title,
    description: article.seoDescription ?? article.excerpt,
    image: [`${siteConfig.url}${article.image ?? "/brand/logo.png"}`],
    datePublished: article.date,
    dateModified: article.date,
    author: { "@type": "Organization", name: article.author ?? siteConfig.name },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: { "@type": "ImageObject", url: `${siteConfig.url}/brand/logo.png` },
    },
    mainEntityOfPage: url,
  };

  const faqLd = article.faqs?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: article.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      }
    : null;

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
      { "@type": "ListItem", position: 2, name: "News", item: `${siteConfig.url}/news` },
      { "@type": "ListItem", position: 3, name: article.seoTitle ?? article.title, item: url },
    ],
  };

  return (
    <>
      <Script
        id={`jsonld-article-${article.slug}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />
      <Script
        id={`jsonld-breadcrumb-${article.slug}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      {faqLd && (
        <Script
          id={`jsonld-faq-${article.slug}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
        />
      )}

      <article className="pt-[150px]">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <Reveal>
            <Link
              href="/news"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-muted transition-colors hover:text-lime"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> All Stories
            </Link>
            <p className="mt-6 text-[0.65rem] font-bold uppercase tracking-[0.25em] text-magenta">
              {article.category} · {formatDate(article.date)} · {article.readingTime}
            </p>
            <h1 className="display mt-4 text-[clamp(2.2rem,5.5vw,3.8rem)] text-white">{article.title}</h1>
            <p className="mt-4 text-lg leading-relaxed text-muted">{article.excerpt}</p>
          </Reveal>
        </div>

        <Reveal className="mx-auto mt-10 max-w-4xl px-4 sm:px-6">
          <ShowArtwork
            art={{ ...article.art, accent: "#f8f6fb", word: article.art.word }}
            image={article.image}
            name={article.title}
            className="aspect-[16/7] w-full rounded-3xl"
          />
        </Reveal>

        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          {article.blocks ? (
            <ArticleContent blocks={article.blocks} />
          ) : (
            <div className="space-y-6 text-base leading-[1.85] text-white/85">
              {article.body.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          )}

          {article.faqs && article.faqs.length > 0 && (
            <section className="mt-14" aria-labelledby="faq-heading">
              <h2 id="faq-heading" className="display text-2xl text-white sm:text-3xl">
                Frequently asked questions
              </h2>
              <div className="mt-6 space-y-6">
                {article.faqs.map((f) => (
                  <div key={f.q}>
                    <h3 className="text-lg font-bold text-white">{f.q}</h3>
                    <p className="mt-2 text-base leading-[1.8] text-white/80">{f.a}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {article.sources && (
            <p className="mt-12 text-xs leading-relaxed text-muted">Sources: {article.sources}</p>
          )}
          <div className="mt-12 border-t border-line pt-8">
            <ShareButtons url={url} title={article.title} />
          </div>
        </div>
      </article>

      <section className="border-t border-line bg-surface/40 py-16" aria-label="Related stories">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading kicker="Keep Reading" title="Related Stories" />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((a, i) => (
              <Reveal key={a.slug} delay={i * 0.08}>
                <Link
                  href={`/news/${a.slug}`}
                  className="group block h-full overflow-hidden rounded-2xl border border-line bg-surface transition-colors hover:border-violet/50"
                >
                  <ShowArtwork
                    art={{ ...a.art, accent: "#f8f6fb", word: a.art.word }}
                    image={a.image}
                    name={a.title}
                    className="aspect-[16/9] w-full"
                  />
                  <div className="p-5">
                    <p className="text-[0.6rem] font-bold uppercase tracking-[0.22em] text-magenta">
                      {a.category} · {formatDate(a.date)}
                    </p>
                    <h3 className="display mt-2 text-xl text-white transition-colors group-hover:text-lime">
                      {a.title}
                    </h3>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
