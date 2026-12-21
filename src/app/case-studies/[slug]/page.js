export const revalidate = 60;


import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import EditorialPortableText from '@/components/EditorialPortableText';
import { sanityClient, urlFor } from '@/lib/sanity.client';
import { caseStudyBySlugQuery } from '@/lib/sanity.queries';

const SITE_URL = 'https://www.dcdenwigwe.com';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  let cs = null;
  try {
    cs = await sanityClient.fetch(caseStudyBySlugQuery, { slug });
  } catch (error) {
    console.error("Error fetching metadata for case study:", error);
  }

  if (!cs) {
    return { title: 'Case Study Not Found | D. C. Denwigwe SAN and Associates' };
  }

  const title = `${cs.title} | D. C. Denwigwe SAN and Associates`;
  const description =
    cs.summary ||
    `Legal case study and client outcome in ${cs.practiceArea || cs.clientIndustry || 'Nigerian law'} by D. C. Denwigwe SAN and Associates.`;
  const imageUrl = cs.image
    ? urlFor(cs.image).width(1200).height(630).url()
    : undefined;
  const publishedTime = cs.publishDate || cs._createdAt;
  const modifiedTime = cs._updatedAt || publishedTime;

  return {
    title,
    description,
    alternates: {
      canonical: `/case-studies/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `/case-studies/${slug}`,
      type: 'article',
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
      ...(imageUrl ? { images: [{ url: imageUrl, alt: cs.title }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(imageUrl ? { images: [imageUrl] } : {}),
    },
  };
}

export default async function CaseStudyPage({ params }) {
  const { slug } = await params;
  let cs = null;
  try {
    cs = await sanityClient.fetch(caseStudyBySlugQuery, { slug });
  } catch (error) {
    console.error("Error fetching case study:", error);
  }

  if (!cs) {
    return notFound();
  }

  const caseStudyUrl = `${SITE_URL}/case-studies/${slug}`;
  const jsonLdImage = cs.image
    ? urlFor(cs.image).width(1200).height(630).url()
    : `${SITE_URL}/images/logoeziefule.png`;

  const caseStudyJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: cs.title,
    description:
      cs.summary ||
      `Legal case study and client outcome by D. C. Denwigwe SAN and Associates.`,
    image: [jsonLdImage],
    datePublished: cs.publishDate || cs._createdAt,
    dateModified: cs._updatedAt || cs.publishDate || cs._createdAt,
    ...(cs.practiceArea || cs.clientIndustry
      ? { articleSection: cs.practiceArea || cs.clientIndustry }
      : {}),
    author: {
      '@type': 'Organization',
      name: 'D. C. Denwigwe SAN and Associates',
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
      '@id': caseStudyUrl,
    },
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(caseStudyJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <header className="subpage-header case">
        <div className="container p-0" style={{ maxWidth: '1600px' }}>
          <Link href="/case-studies" className="text-white opacity-75 text-decoration-none small mb-3 d-inline-block hover-primary">&larr; Back to Case Studies</Link>
          <h1 className="display-4 fw-bold">{cs.title}</h1>
          <p className="lead opacity-75">{cs.clientIndustry}</p>
        </div>
      </header>

      <section className="container p-0 py-5" style={{ maxWidth: '1600px' }}>
        <div className="row justify-content-center">
          <div className="col-12">
            {cs.image && (
              <div className="position-relative mb-5 rounded shadow-sm overflow-hidden" style={{ height: '400px' }}>
                <Image src={urlFor(cs.image).url()} alt={cs.title} fill className="object-cover" />
              </div>
            )}

            <div className="row g-4 g-lg-5">
              <div className="col-lg-3">
                <div className="bg-light p-4 rounded shadow-sm border sticky-top" style={{ top: '100px' }}>
                  <h2 className="h5 fw-bold mb-4 border-bottom pb-2 text-primary">Case Details</h2>
                  <div className="mb-4">
                    <h3 className="h6 text-uppercase fw-bold text-muted small mb-1">Industry</h3>
                    <p className="fw-semibold">{cs.clientIndustry}</p>
                  </div>
                  <div className="mb-0">
                    <h3 className="h6 text-uppercase fw-bold text-muted small mb-1">Date</h3>
                    <p className="fw-semibold mb-0">{new Date(cs.publishDate || cs._updatedAt || cs._createdAt).toLocaleDateString('en-NG', { dateStyle: 'long' })}</p>
                  </div>
                </div>
              </div>

              <div className="col-lg-9">
                <div className="bg-white p-4 p-md-5 rounded shadow-sm border">
                  {cs.details ? (
                    <div className="content-readable text-muted fs-5 lh-lg">
                      <EditorialPortableText value={cs.details} />
                    </div>
                  ) : (
                    <div className="mb-0">
                      <h2 className="h4 fw-bold mb-3 text-primary">Case Summary</h2>
                      <p className="text-muted fs-5 lh-lg">{cs.summary}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
