export const revalidate = 60;

import { cache } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import EditorialPortableText from '@/components/EditorialPortableText';
import FaqSection, {
  buildFaqJsonLd,
  extractPortableTextExcerpt,
  getValidFaqs,
} from '@/components/FaqSection';
import { sanityClient, urlFor } from '@/lib/sanity.client';
import { articleBySlugQuery } from '@/lib/sanity.queries';

const SITE_URL = 'https://www.dcdenwigwe.com';
const OG_IMAGE = '/images/articles.avif';

const getArticleBySlug = cache(async (slug) => {
  try {
    return await sanityClient.fetch(articleBySlugQuery, { slug });
  } catch (error) {
    console.error("Error fetching article:", error);
    return null;
  }
});

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return { title: 'Article Not Found | D. C. Denwigwe SAN and Associates' };
  }

  const seoTitle = article.seoTitle?.trim();
  const title = seoTitle || `${article.title} | D. C. DENWIGWE SAN AND ASSOCIATES`;
  const description =
    article.seoDescription?.trim() ||
    article.excerpt?.trim() ||
    extractPortableTextExcerpt(article.body) ||
    `Legal analysis and insights on ${article.title} by D. C. Denwigwe SAN and Associates.`;
  const ogImage = article.coverImage
    ? {
        url: urlFor(article.coverImage).width(1200).height(630).url(),
        width: 1200,
        height: 630,
        alt: seoTitle || article.title,
      }
    : {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: seoTitle || article.title,
      };
  const publishedTime = article.publishedAt || article._createdAt;
  const modifiedTime = article._updatedAt || publishedTime;

  return {
    title,
    description,
    ...(article.seoKeywords ? { keywords: article.seoKeywords } : {}),
    alternates: {
      canonical: `/articles/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `/articles/${slug}`,
      type: 'article',
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
      ...(article.author ? { authors: [article.author] } : {}),
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage.url],
    },
  };
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return notFound();
  }

  const articleUrl = `${SITE_URL}/articles/${slug}`;
  const seoTitle = article.seoTitle?.trim();
  const articleDescription =
    article.seoDescription?.trim() ||
    article.excerpt?.trim() ||
    extractPortableTextExcerpt(article.body) ||
    `Legal analysis and insights on ${article.title} by D. C. Denwigwe SAN and Associates.`;
  const jsonLdImage = article.coverImage
    ? urlFor(article.coverImage).width(1200).height(630).url()
    : `${SITE_URL}/images/logoeziefule.png`;

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: seoTitle || article.title,
    description: articleDescription,
    image: [jsonLdImage],
    datePublished: article.publishedAt || article._createdAt,
    dateModified: article._updatedAt || article.publishedAt || article._createdAt,
    author: {
      '@type': article.author ? 'Person' : 'Organization',
      name: article.author || 'D. C. Denwigwe SAN and Associates',
    },
    publisher: {
      '@type': 'LegalService',
      name: 'D. C. Denwigwe SAN and Associates',
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/images/logoeziefule.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
  };

  const faqs = getValidFaqs(article.faqs);
  const faqJsonLd = buildFaqJsonLd(faqs);

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c'),
          }}
        />
      )}
      <header className="subpage-header articles">
        <div className="container p-0" style={{ maxWidth: '1600px' }}>
          <Link href="/articles" className="text-white opacity-75 text-decoration-none small mb-3 d-inline-block hover-primary hero-reveal">&larr; Back to Articles</Link>
          <h1 className="display-4 fw-bold hero-reveal hero-delay-1">{article.title}</h1>
          <div className="d-flex align-items-center gap-3 mt-3 hero-reveal hero-delay-2">
             <span className="badge bg-primary text-uppercase">{article.category?.replace('-', ' ')}</span>
             <span className="text-white opacity-75 small">{new Date(article._updatedAt || article._createdAt).toLocaleDateString('en-NG', { dateStyle: 'long' })}</span>
          </div>
        </div>
      </header>

      <section className="container p-0 py-5" style={{ maxWidth: '1600px' }}>
        <div className="row justify-content-center">
          <div className="col-12">
            {article.coverImage && (
              <div className="position-relative mb-5 rounded shadow-sm overflow-hidden reveal-scale" style={{ height: '500px' }}>
                <Image src={urlFor(article.coverImage).url()} alt={article.title} fill className="object-cover" />
              </div>
            )}

            <div className="bg-white p-4 p-md-5 rounded shadow-sm border reveal-up">
               <div className="mb-4 pb-4 border-bottom d-flex justify-content-between align-items-center">
                 <p className="mb-0 text-muted">Written by: <strong className="text-dark">{article.author || 'D. C. Denwigwe SAN and Associates'}</strong></p>
               </div>

               <div className="content-readable text-muted fs-5 lh-lg">
                 <EditorialPortableText value={article.body} />
               </div>

               <div className="mt-5 pt-5 border-top">
                 <h2 className="h5 fw-bold mb-4">Share this article</h2>
                 <div className="d-flex gap-3">
                    <button className="btn btn-sm btn-outline-secondary px-4 fw-bold">Twitter / X</button>
                    <button className="btn btn-sm btn-outline-secondary px-4 fw-bold">LinkedIn</button>
                    <button className="btn btn-sm btn-outline-secondary px-4 fw-bold">Facebook</button>
                 </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      <FaqSection faqs={faqs} accordionId="articleFaqAccordion" />
    </main>
  );
}
