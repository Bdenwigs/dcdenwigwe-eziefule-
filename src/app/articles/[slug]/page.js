export const revalidate = 60;

import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import EditorialPortableText from '@/components/EditorialPortableText';
import { sanityClient, urlFor } from '@/lib/sanity.client';
import { articleBySlugQuery } from '@/lib/sanity.queries';

const SITE_URL = 'https://www.dcdenwigwe.com';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  let article = null;
  try {
    article = await sanityClient.fetch(articleBySlugQuery, { slug });
  } catch (error) {
    console.error("Error fetching metadata for article:", error);
  }

  if (!article) {
    return { title: 'Article Not Found | D. C. Denwigwe SAN and Associates' };
  }

  const title = `${article.title} | D. C. Denwigwe SAN and Associates`;
  const description =
    article.seoDescription ||
    article.excerpt ||
    `Legal analysis and insights on ${article.title} by D. C. Denwigwe SAN and Associates.`;
  const imageUrl = article.coverImage
    ? urlFor(article.coverImage).width(1200).height(630).url()
    : undefined;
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
      ...(imageUrl ? { images: [{ url: imageUrl, alt: article.title }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(imageUrl ? { images: [imageUrl] } : {}),
    },
  };
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  let article = null;
  try {
    article = await sanityClient.fetch(articleBySlugQuery, { slug });
  } catch (error) {
    console.error("Error fetching article:", error);
  }

  if (!article) {
    return notFound();
  }

  const articleUrl = `${SITE_URL}/articles/${slug}`;
  const jsonLdImage = article.coverImage
    ? urlFor(article.coverImage).width(1200).height(630).url()
    : `${SITE_URL}/images/logoeziefule.png`;

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description:
      article.seoDescription ||
      article.excerpt ||
      `Legal analysis and insights on ${article.title} by D. C. Denwigwe SAN and Associates.`,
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

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <header className="subpage-header articles">
        <div className="container p-0" style={{ maxWidth: '1600px' }}>
          <Link href="/articles" className="text-white opacity-75 text-decoration-none small mb-3 d-inline-block hover-primary">&larr; Back to Articles</Link>
          <h1 className="display-4 fw-bold">{article.title}</h1>
          <div className="d-flex align-items-center gap-3 mt-3">
             <span className="badge bg-primary text-uppercase">{article.category?.replace('-', ' ')}</span>
             <span className="text-white opacity-75 small">{new Date(article._updatedAt || article._createdAt).toLocaleDateString('en-NG', { dateStyle: 'long' })}</span>
          </div>
        </div>
      </header>

      <section className="container p-0 py-5" style={{ maxWidth: '1600px' }}>
        <div className="row justify-content-center">
          <div className="col-12">
            {article.coverImage && (
              <div className="position-relative mb-5 rounded shadow-sm overflow-hidden" style={{ height: '500px' }}>
                <Image src={urlFor(article.coverImage).url()} alt={article.title} fill className="object-cover" />
              </div>
            )}

            <div className="bg-white p-4 p-md-5 rounded shadow-sm border">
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
    </main>
  );
}
