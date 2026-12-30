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
import { caseStudyBySlugQuery } from '@/lib/sanity.queries';
import { buildBreadcrumbJsonLd, serializeJsonLd } from '@/lib/structuredData';

const SITE_URL = 'https://www.dcdenwigwe.com';
const OG_IMAGE = '/images/case.jpg';

export async function generateStaticParams() {
  try {
    const studies = await sanityClient.fetch(
      `*[_type == "caseStudy" && !(_id in path("drafts.**")) && defined(slug.current)]{ "slug": slug.current }`
    );
    return (studies || []).filter((study) => study?.slug).map((study) => ({ slug: study.slug }));
  } catch (error) {
    console.error('Error generating static params for case studies:', error);
    return [];
  }
}

const getCaseStudyBySlug = cache(async (slug) => {
  try {
    return await sanityClient.fetch(caseStudyBySlugQuery, { slug });
  } catch (error) {
    console.error("Error fetching case study:", error);
    return null;
  }
});

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const cs = await getCaseStudyBySlug(slug);

  if (!cs) {
    return { title: 'Case Study Not Found | D. C. Denwigwe SAN and Associates' };
  }

  const seoTitle = cs.seoTitle?.trim();
  const title = seoTitle || `${cs.title} | D. C. DENWIGWE SAN AND ASSOCIATES`;
  const description =
    cs.seoDescription?.trim() ||
    cs.summary?.trim() ||
    extractPortableTextExcerpt(cs.details) ||
    `Legal case study and client outcome in ${cs.practiceArea || cs.clientIndustry || 'Nigerian law'} by D. C. Denwigwe SAN and Associates.`;
  const ogImage = cs.image
    ? {
        url: urlFor(cs.image).width(1200).height(630).url(),
        width: 1200,
        height: 630,
        alt: seoTitle || cs.title,
      }
    : {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: seoTitle || cs.title,
      };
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

export default async function CaseStudyPage({ params }) {
  const { slug } = await params;
  const cs = await getCaseStudyBySlug(slug);

  if (!cs) {
    return notFound();
  }

  const caseStudyUrl = `${SITE_URL}/case-studies/${slug}`;
  const seoTitle = cs.seoTitle?.trim();
  const caseStudyDescription =
    cs.seoDescription?.trim() ||
    cs.summary?.trim() ||
    extractPortableTextExcerpt(cs.details) ||
    `Legal case study and client outcome by D. C. Denwigwe SAN and Associates.`;
  const jsonLdImage = cs.image
    ? urlFor(cs.image).width(1200).height(630).url()
    : `${SITE_URL}/images/logoeziefule.png`;

  const caseStudyJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: seoTitle || cs.title,
    description: caseStudyDescription,
    inLanguage: 'en-NG',
    isAccessibleForFree: true,
    image: [jsonLdImage],
    datePublished: cs.publishDate || cs._createdAt,
    dateModified: cs._updatedAt || cs.publishDate || cs._createdAt,
    ...(cs.practiceArea || cs.clientIndustry
      ? { articleSection: cs.practiceArea || cs.clientIndustry }
      : {}),
    author: {
      '@type': 'Organization',
      name: 'D. C. Denwigwe SAN and Associates',
      url: SITE_URL,
    },
    publisher: {
      '@type': 'LegalService',
      name: 'D. C. Denwigwe SAN and Associates',
      url: SITE_URL,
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

  const faqs = getValidFaqs(cs.faqs);
  const faqJsonLd = buildFaqJsonLd(faqs);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Case Studies', path: '/case-studies' },
    { name: cs.title, path: `/case-studies/${slug}` },
  ]);

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(caseStudyJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(breadcrumbJsonLd),
        }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(faqJsonLd),
          }}
        />
      )}
      <header className="subpage-header case">
        <div className="container p-0" style={{ maxWidth: '1600px' }}>
          <Link href="/case-studies" className="text-white opacity-75 text-decoration-none small mb-3 d-inline-block hover-primary hero-reveal">&larr; Back to Case Studies</Link>
          <h1 className="display-4 fw-bold hero-reveal hero-delay-1">{cs.title}</h1>
          <p className="lead opacity-75 hero-reveal hero-delay-2">{cs.clientIndustry}</p>
        </div>
      </header>

      <section className="container p-0 py-5" style={{ maxWidth: '1600px' }}>
        <div className="row justify-content-center">
          <div className="col-12">
            {cs.image && (
              <div className="position-relative mb-5 rounded shadow-sm overflow-hidden reveal-scale" style={{ height: '400px' }}>
                <Image src={urlFor(cs.image).url()} alt={cs.title} fill sizes="(max-width: 1600px) 100vw, 1552px" priority className="object-cover" />
              </div>
            )}

            <div className="row g-4 g-lg-5">
              <div className="col-lg-3 reveal-left">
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

              <div className="col-lg-9 reveal-right delay-1">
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

      <FaqSection faqs={faqs} accordionId="caseStudyFaqAccordion" />
    </main>
  );
}
