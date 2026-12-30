import Link from 'next/link';
import { notFound } from 'next/navigation';
import { sectors, getSectorBySlug } from '@/data/sectors';
import { AREA_SERVED_HUBS, buildBreadcrumbJsonLd, serializeJsonLd } from '@/lib/structuredData';

const SITE_URL = 'https://www.dcdenwigwe.com';
const OG_IMAGE = '/images/sectors.avif';

export const dynamicParams = false;

export function generateStaticParams() {
  return sectors.map((sector) => ({
    slug: sector.slug,
  }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const sector = getSectorBySlug(slug);

  if (!sector) {
    return { title: 'Sector Not Found | D. C. Denwigwe SAN and Associates' };
  }

  return {
    title: sector.seoTitle,
    description: sector.seoDescription,
    keywords: sector.keywords,
    alternates: {
      canonical: `/sectors/${slug}`,
    },
    openGraph: {
      title: sector.seoTitle,
      description: sector.seoDescription,
      url: `/sectors/${slug}`,
      type: 'website',
      images: [
        {
          url: OG_IMAGE,
          width: 1200,
          height: 630,
          alt: sector.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: sector.seoTitle,
      description: sector.seoDescription,
      images: [OG_IMAGE],
    },
  };
}

export default async function SectorDetailPage({ params }) {
  const { slug } = await params;
  const sector = getSectorBySlug(slug);

  if (!sector) {
    notFound();
  }

  const pageUrl = `${SITE_URL}/sectors/${slug}`;

  const legalServiceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LegalService',
    name: `${sector.title} | D. C. Denwigwe SAN and Associates`,
    serviceType: sector.title,
    url: pageUrl,
    description: sector.seoDescription,
    image: `${SITE_URL}${OG_IMAGE}`,
    areaServed: AREA_SERVED_HUBS,
    provider: {
      '@type': 'LegalService',
      name: 'D. C. Denwigwe SAN and Associates',
      alternateName: 'Eziefule Chambers',
      url: SITE_URL,
      telephone: ['+234 702 666 3957', '+234 803 325 3970'],
      email: 'denwigweowerri@gmail.com',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'No. 34 Works Road (Beside Madonna Model Schools, via Bala Junction)',
        addressLocality: 'Owerri Municipal',
        addressRegion: 'Imo State',
        addressCountry: 'NG',
      },
      founder: {
        '@type': 'Person',
        name: 'D.C. Denwigwe SAN',
        jobTitle: 'Principal Partner',
      },
    },
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: sector.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  const whyChooseIcons = ['fa-award', 'fa-gavel', 'fa-landmark'];

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Sectors', path: '/sectors' },
    { name: sector.title, path: `/sectors/${slug}` },
  ]);

  return (
    <main className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(legalServiceJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(faqJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(breadcrumbJsonLd),
        }}
      />

      {/* Hero Section */}
      <header
        className="subpage-header sector position-relative d-flex align-items-center overflow-hidden"
        style={{ minHeight: '75vh' }}
      >
        <div className="container position-relative z-index-2 py-5">
          <div className="row">
            <div className="col-xl-9 col-lg-10">
              <div className="mb-3 pt-4 mt-4 hero-reveal">
                <Link
                  href="/sectors"
                  className="text-white opacity-75 text-decoration-none small d-inline-block mb-3 hover-primary"
                >
                  &larr; All Industry Sectors
                </Link>
                <div>
                  <span
                    className="badge px-4 py-2 text-uppercase fw-bold tracking-widest"
                    style={{ backgroundColor: '#996515', fontSize: '0.8rem' }}
                  >
                    Industry Sector Practice
                  </span>
                </div>
              </div>
              <h1
                className="display-3 fw-bold mb-4 text-shadow hero-reveal hero-delay-1"
                style={{ fontFamily: 'Tahoma, sans-serif' }}
              >
                {sector.h1}
              </h1>
              <p
                className="lead fs-4 opacity-90 text-white mb-5 hero-reveal hero-delay-2"
                style={{ maxWidth: '820px', lineHeight: '1.5' }}
              >
                {sector.heroSubtitle}
              </p>
              <div className="hero-reveal hero-delay-2">
                <Link
                  href="/contact"
                  className="btn btn-primary btn-sm px-5 py-2 fw-bold rounded-pill shadow-sm text-uppercase"
                >
                  Schedule a Consultation
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Nigerian Regulatory & Legal Landscape + Why Choose Us */}
      <section className="py-5 py-lg-10 bg-white">
        <div className="container">
          <div className="row g-5 align-items-start">
            <article className="col-lg-7 reveal-left">
              <p className="text-golden fw-bold text-uppercase mb-3 tracking-widest">
                Nigerian Regulatory &amp; Legal Landscape
              </p>
              <h2 className="display-5 fw-bold mb-4" style={{ fontFamily: 'Tahoma, sans-serif' }}>
                {sector.title} Counsel Across Nigeria
              </h2>
              <div className="mb-4" style={{ width: '80px', height: '4px', backgroundColor: '#996515' }}></div>
              {sector.overview.map((paragraph, index) => (
                <p key={index} className="fs-5 lh-lg text-muted mb-4">
                  {paragraph}
                </p>
              ))}
            </article>

            <div className="col-lg-5 sticky-lg-top" style={{ top: '110px' }}>
              <div className="bg-light p-4 p-xl-5 rounded-4 shadow-sm border-top border-5 border-golden reveal-right delay-1">
                <h2 className="h3 fw-bold mb-3 text-dark">
                  Our Approach to Representation 
                </h2>
                <p className="text-muted fs-6 mb-4">
                    Based in Owerri with nationwide reach, we offer legal representation and advisory services across all Nigerian jurisdictions.
                </p>
                <ul className="list-unstyled mb-0">
                  {sector.whyChoose.map((item, idx) => (
                    <li key={idx} className={idx < sector.whyChoose.length - 1 ? 'mb-4 d-flex' : 'mb-0 d-flex'}>
                      <div
                        className="rounded-circle bg-white shadow-sm d-flex align-items-center justify-content-center me-3"
                        style={{ minWidth: '52px', height: '52px' }}
                      >
                        <i className={`fa-solid ${whyChooseIcons[idx % whyChooseIcons.length]} fs-5 text-golden`}></i>
                      </div>
                      <div>
                        <h3 className="h5 fw-bold mb-1">{item.title}</h3>
                        <p className="fs-6 text-muted mb-0">{item.text}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Legal & Regulatory Services */}
      <section className="py-5 py-lg-10 bg-light">
        <div className="container">
          <div className="row justify-content-center text-center mb-5 reveal-up">
            <div className="col-xl-8">
              <p className="text-golden fw-bold text-uppercase mb-3 tracking-widest">
                Scope of Representation
              </p>
              <h2 className="display-5 fw-bold" style={{ fontFamily: 'Tahoma, sans-serif' }}>
                Key Legal &amp; Regulatory Services
              </h2>
              <div className="mx-auto mt-3 mb-4" style={{ width: '80px', height: '4px', backgroundColor: '#996515' }}></div>
              <p className="lead text-muted fs-5">
                Focused advisory, transactional, and litigation support tailored for {sector.title.toLowerCase()}.
              </p>
            </div>
          </div>

          <div className="row g-4 justify-content-center">
            {sector.keyServices.map((service, index) => (
              <div key={index} className={`col-lg-6 col-md-6 reveal-up ${index % 2 === 1 ? 'delay-1' : ''}`.trim()}>
                <div className="card h-100 border-0 shadow-sm rounded-4 p-4 p-xl-5 transition-all hover-lift bg-white">
                  <div className="mb-4">
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center"
                      style={{ width: '70px', height: '70px', backgroundColor: 'rgba(153, 101, 21, 0.1)' }}
                    >
                      <i className={`fa-solid ${service.icon} fs-2`} style={{ color: '#996515' }}></i>
                    </div>
                  </div>
                  <h3 className="h4 fw-bold mb-3">{service.title}</h3>
                  <p className="text-muted lh-base mb-0">{service.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="py-5 py-lg-10 bg-white">
        <div className="container">
          <div className="row justify-content-center text-center mb-5 reveal-up">
            <div className="col-xl-8">
              <p className="text-golden fw-bold text-uppercase mb-3 tracking-widest">
                Client Guidance
              </p>
              <h2 className="display-5 fw-bold" style={{ fontFamily: 'Tahoma, sans-serif' }}>
                Frequently Asked Questions
              </h2>
              <div className="mx-auto mt-3 mb-4" style={{ width: '80px', height: '4px', backgroundColor: '#996515' }}></div>
            </div>
          </div>

          <div className="row justify-content-center reveal-up delay-1">
            <div className="col-lg-9">
              <div className="accordion" id="sectorFaqAccordion">
                {sector.faqs.map((faq, index) => {
                  const headingId = `sector-faq-heading-${index}`;
                  const collapseId = `sector-faq-collapse-${index}`;
                  return (
                    <div key={index} className="accordion-item border-0 shadow-sm mb-3 rounded-4 overflow-hidden">
                      <h3 className="accordion-header" id={headingId}>
                        <button
                          className={
                            index === 0
                              ? 'accordion-button fw-bold fs-5 p-4'
                              : 'accordion-button collapsed fw-bold fs-5 p-4'
                          }
                          type="button"
                          data-bs-toggle="collapse"
                          data-bs-target={`#${collapseId}`}
                          aria-expanded={index === 0 ? 'true' : 'false'}
                          aria-controls={collapseId}
                        >
                          {faq.question}
                        </button>
                      </h3>
                      <div
                        id={collapseId}
                        className={index === 0 ? 'accordion-collapse collapse show' : 'accordion-collapse collapse'}
                        aria-labelledby={headingId}
                        data-bs-parent="#sectorFaqAccordion"
                      >
                        <div className="accordion-body px-4 pb-4 pt-0 text-muted fs-5 lh-lg">
                          {faq.answer}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Practice Areas & Case Studies */}
      <section className="py-5 bg-light">
        <div className="container py-lg-4">
          <div className="text-center mb-5 reveal-up">
            <p className="text-golden fw-bold text-uppercase mb-2 tracking-widest">
              Explore Further
            </p>
            <h2 className="display-5 fw-bold" style={{ fontFamily: 'Tahoma, sans-serif' }}>
              Related Practice Areas &amp; Insights
            </h2>
            <div className="mx-auto mt-3" style={{ width: '80px', height: '4px', backgroundColor: '#996515' }}></div>
          </div>

          <div className="row g-4 justify-content-center">
            {sector.relatedLinks.map((item, idx) => (
              <div key={idx} className={`col-lg-4 col-md-6 reveal-up ${['', 'delay-1', 'delay-2'][idx % 3]}`.trim()}>
                <Link href={item.href} className="text-decoration-none d-block h-100">
                  <div className="card h-100 border-0 shadow-sm rounded-4 p-4 transition-all hover-lift bg-white">
                    <span className="badge btn text-uppercase align-self-start mb-3 px-3 py-2">
                      {item.type}
                    </span>
                    <h3 className="h5 fw-bold text-dark mb-3">{item.label}</h3>
                    <span className="fw-bold text-golden mt-auto small text-uppercase">
                      Explore {item.type} <span className="btn-arrow">&rarr;</span>
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </div>

          <div className="text-center mt-5 d-flex justify-content-center gap-3 flex-wrap reveal-up delay-2">
            <Link href="/services" className="btn btn-outline-primary px-4 py-2 fw-bold rounded-pill">
              View All Services
            </Link>
            <Link href="/case-studies" className="btn btn-outline-primary px-4 py-2 fw-bold rounded-pill">
              View Case Studies
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-5 py-lg-12 bg-dark text-white text-center position-relative overflow-hidden">
        <div
          className="position-absolute top-0 start-0 w-100 h-100 opacity-25"
          style={{
            backgroundImage: 'radial-gradient(#996515 2px, transparent 2px)',
            backgroundSize: '40px 40px',
          }}
        ></div>
        <div className="container position-relative z-index-1 py-5">
          <div className="row justify-content-center">
            <div className="col-xl-8 col-lg-10">
              <h2 className="display-4 fw-bold mb-4 reveal-up">
                Need Specialized Counsel in {sector.title}?
              </h2>
              <p className="lead mb-5 fs-4 opacity-75 reveal-up delay-1">
                Consult with Chief D.C. Denwigwe, SAN and our team at Eziefule Chambers for authoritative representation across Nigeria.
              </p>
              <div className="reveal-up delay-2">
                <Link
                  href="/contact"
                  className="btn btn-primary btn-md px-5 py-4 fw-bold rounded-pill shadow-lg text-uppercase tracking-widest"
                >
                  Schedule a Consultation
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <style
        dangerouslySetInnerHTML={{
          __html: `
            .py-lg-10 { padding-top: 6rem !important; padding-bottom: 6rem !important; }
            .py-lg-12 { padding-top: 8rem !important; padding-bottom: 8rem !important; }
            .tracking-widest { letter-spacing: 0.2em; }
            .text-golden { color: #996515 !important; }
            .border-golden { border-color: #996515 !important; }
            .z-index-1 { z-index: 1; }
            .z-index-2 { z-index: 2; }
          `,
        }}
      />
    </main>
  );
}
