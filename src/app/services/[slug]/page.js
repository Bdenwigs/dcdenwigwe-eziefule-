export const revalidate = 60;


import { cache } from 'react';
import { sanityClient, urlFor } from '@/lib/sanity.client';
import { practiceAreaBySlugQuery } from '@/lib/sanity.queries';
import { AREA_SERVED_HUBS, buildBreadcrumbJsonLd, serializeJsonLd } from '@/lib/structuredData';
import { PortableText } from '@portabletext/react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

const SITE_URL = 'https://www.dcdenwigwe.com';
const OG_IMAGE = '/images/service.avif';

export async function generateStaticParams() {
  try {
    const areas = await sanityClient.fetch(
      `*[_type == "practiceArea" && !(_id in path("drafts.**")) && defined(slug.current)]{ "slug": slug.current }`
    );
    const slugs = new Set(
      (areas || [])
        .map((area) => (area?.slug === 'due-dilligence' ? 'due-diligence' : area?.slug))
        .filter(Boolean)
    );
    return Array.from(slugs).map((slug) => ({ slug }));
  } catch (error) {
    console.error('Error generating static params for services:', error);
    return [];
  }
}

const getPracticeAreaBySlug = cache(async (slug) => {
  try {
    const area = await sanityClient.fetch(practiceAreaBySlugQuery, { slug });
    if (area || slug !== 'due-diligence') return area;
    return await sanityClient.fetch(practiceAreaBySlugQuery, { slug: 'due-dilligence' });
  } catch (error) {
    console.error("Error fetching service details:", error);
    return null;
  }
});

const extractDescriptionExcerpt = (blocks) => {
  if (!blocks || !Array.isArray(blocks)) return '';
  const normalBlocks = blocks.filter(
    (block) =>
      block?._type === 'block' &&
      (!block.style || block.style === 'normal') &&
      Array.isArray(block.children)
  );
  const targetBlocks =
    normalBlocks.length > 0
      ? normalBlocks
      : blocks.filter((block) => block?._type === 'block' && Array.isArray(block.children));
  const text = targetBlocks
    .map((block) => block.children.map((child) => child.text || '').join(''))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return '';
  return text.length > 157 ? `${text.slice(0, 157).trim()}...` : text;
};

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const area = await getPracticeAreaBySlug(slug);

  if (!area) return { title: 'Service Not Found | D. C. Denwigwe SAN and Associates' };

  const areaTitle = area.title === 'Due Dilligence' ? 'Due Diligence' : area.title;
  const title = area.seoTitle || `${areaTitle} | D. C. Denwigwe SAN and Associates`;
  const description =
    area.seoDescription ||
    extractDescriptionExcerpt(area.description) ||
    `Professional legal services in ${areaTitle} by D. C. Denwigwe SAN and Associates across Nigeria.`;

  return {
    title,
    description,
    keywords: area.seoKeywords || `legal services, ${areaTitle}, Nigeria, law firm`,
    alternates: {
      canonical: `/services/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `/services/${slug}`,
      type: 'website',
      images: [
        {
          url: OG_IMAGE,
          width: 1200,
          height: 630,
          alt: areaTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [OG_IMAGE],
    },
  };
}

const portableTextComponents = {
  block: {
    h1: ({ children }) => <h2 className="display-5 fw-bold mb-4 mt-5 text-dark border-bottom pb-3">{children}</h2>,
    h2: ({ children }) => <h2 className="display-5 fw-bold mb-4 mt-5 text-dark border-bottom pb-3">{children}</h2>,
    h3: ({ children }) => <h3 className="h2 fw-bold mb-3 mt-5 text-primary">{children}</h3>,
    h4: ({ children }) => <h3 className="h4 fw-bold mb-3 mt-4 text-dark">{children}</h3>,
    blockquote: ({ children }) => (
      <div className="bg-light p-4 p-md-5 my-5 border-start border-5 border-golden rounded-end shadow-sm quote-block">
        <p className="fs-3 fst-italic mb-0 text-muted lh-base">{children}</p>
      </div>
    ),
    normal: ({ children }) => <p className="fs-4 lh-lg text-muted mb-4">{children}</p>,
  },
  list: {
    bullet: ({ children }) => <ul className="list-unstyled mb-5 ps-lg-4">{children}</ul>,
  },
  listItem: {
    bullet: ({ children }) => (
      <li className="d-flex align-items-start mb-4 fs-4 text-muted">
        <i className="fa-solid fa-check-circle mt-1 me-3 text-golden fs-5"></i>
        <span>{children}</span>
      </li>
    ),
  },
};

export default async function ServiceDetailPage({ params }) {
  const { slug } = await params;
  const area = await getPracticeAreaBySlug(slug);

  if (!area) {
    notFound();
  }

  const areaTitle = area.title === 'Due Dilligence' ? 'Due Diligence' : area.title;
  const pageUrl = `${SITE_URL}/services/${slug}`;
  const serviceDescription =
    area.seoDescription ||
    extractDescriptionExcerpt(area.description) ||
    `Professional legal services in ${areaTitle} by D. C. Denwigwe SAN and Associates across Nigeria.`;

  const legalServiceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LegalService',
    name: `${areaTitle} | D. C. Denwigwe SAN and Associates`,
    serviceType: areaTitle,
    url: pageUrl,
    description: serviceDescription,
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
    ...(area.team && area.team.length > 0
      ? {
          employee: area.team.map((member) => ({
            '@type': 'Person',
            name: member.name,
            ...(member.position ? { jobTitle: member.position } : {}),
            ...(member.slug ? { url: `${SITE_URL}/team/${member.slug}` } : {}),
          })),
        }
      : {}),
  };

  const faqs = (area.faqs || []).filter((faq) => faq?.question && faq?.answer);
  const faqJsonLd =
    faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        }
      : null;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: areaTitle, path: `/services/${slug}` },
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
      {/* High-Impact Hero - Optimized for Wide Screens */}
      <header className="subpage-header services position-relative d-flex align-items-center overflow-hidden" style={{ minHeight: '75vh' }}>
        <div className="container position-relative z-index-2 pb-5">
          <div className="row">
            <div className="col-xl-8 col-lg-10">
              <div className="mb-4 pt-5 mt-5 hero-reveal">
                <span className="badge px-4 py-2 text-uppercase fw-bold mb-1 tracking-widest" style={{ backgroundColor: '#996515', fontSize: '0.8rem' }}>
                  Specialized Legal Practice
                </span>
              </div>
              <h1 className="display-1 fw-bold mb-4 text-shadow hero-reveal hero-delay-1" style={{ fontFamily: 'Tahoma, sans-serif' }}>{areaTitle}</h1>
              <p className="lead fs-3 opacity-90 text-white pb-lg-3 hero-reveal hero-delay-2" style={{ maxWidth: '800px', lineHeight: '1.4' }}>
                Delivering strategic excellence and authoritative representation in {areaTitle.toLowerCase()} across Nigeria.
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Section 1: Overview & Expertise Grid - Split Layout on Large Screens */}
      <section className="py-5 py-lg-10">
        <div className="container">
          <div className="row g-5 g-xl-10 align-items-start">
            <div className="col-lg-7 reveal-left">
              <p className="text-golden fw-bold text-uppercase mb-4 tracking-widest">Deep-Dive Analysis</p>
              <h2 className="display-3 fw-bold mb-5">Professional Scope</h2>
              <article className="service-prose">
                {area.description ? (
                  <PortableText value={area.description} components={portableTextComponents} />
                ) : (
                  <p className="fs-4 text-muted">We are currently updating our detailed service portfolio for {areaTitle} to provide the most accurate insights into our latest legal methodologies.</p>
                )}
              </article>
            </div>
            <div className="col-lg-5 sticky-lg-top" style={{ top: '120px' }}>
              <div className="bg-light p-4 p-xl-5 rounded-4 shadow-sm border-top border-5 border-golden reveal-right delay-1">
                <h2 className="display-6 fw-bold mb-4 text-dark">Strategic Edge</h2>
                <p className="text-muted fs-5 mb-5">Our firm provides a distinct advantage through our unique combination of heritage and innovation.</p>
                <ul className="list-unstyled mb-0">
                  {[
                    { icon: 'fa-shield-halved', title: 'Risk Mitigation', text: 'Proactive identification and neutralization of legal vulnerabilities before they escalate.' },
                    { icon: 'fa-chart-line', title: 'Outcome Driven', text: 'Our strategies are engineered to achieve your specific commercial or personal goals.' },
                    { icon: 'fa-scale-balanced', title: 'Ethical Dominance', text: 'Representation that commands respect through strict adherence to the highest legal standards.' }
                  ].map((item, i) => (
                    <li key={i} className="mb-5 d-flex">
                      <div className="rounded-circle bg-white shadow-sm d-flex align-items-center justify-content-center me-4" style={{ minWidth: '60px', height: '60px' }}>
                         <i className={`fa-solid ${item.icon} fs-4 text-golden`}></i>
                      </div>
                      <div>
                        <h3 className="h5 fw-bold mb-2">{item.title}</h3>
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

      {/* Section 2: Engagement Flow - Large Screen Optimization */}
      <section className="py-5 py-lg-10 bg-light">
        <div className="container">
          <div className="row justify-content-center text-center mb-5 reveal-up">
            <div className="col-xl-8">
              <p className="text-golden fw-bold text-uppercase mb-3 tracking-widest">Our Methodology</p>
              <h2 className="display-4 fw-bold">The Engagement Framework</h2>
              <div className="mx-auto mt-4 mb-4" style={{ width: '80px', height: '4px', backgroundColor: '#996515' }}></div>
              <p className="lead text-muted fs-4">A structured, transparent, and results-oriented approach to your legal challenges.</p>
            </div>
          </div>
          
          <div className="row g-4 g-xl-5 mt-5">
            {[
              { step: '01', title: 'Discovery & Consultation', text: 'Initial thorough audit of the legal landscape surrounding your specific case or requirement.' },
              { step: '02', title: 'Strategic Engineering', text: 'Development of a customized legal roadmap utilizing multi-disciplinary insights.' },
              { step: '03', title: 'Execution & Advocacy', text: 'Assertive implementation of the strategy through litigation, negotiation, or advisory channels.' },
              { step: '04', title: 'Review & Resolution', text: 'Continuous monitoring and refinement to ensure the final outcome meets our standards of excellence.' }
            ].map((item, i) => (
              <div key={i} className={`col-xl-3 col-md-6 reveal-up ${['', 'delay-1', 'delay-2', 'delay-3'][i % 4]}`.trim()}>
                <div className="p-4 p-xl-5 bg-white rounded-4 shadow-sm h-100 transition-all hover-lift-lg border-bottom border-5 border-transparent hover-border-golden">
                  <span className="display-2 fw-bold text-light mb-4 d-block" style={{ color: '#e9ecef !important' }}>{item.step}</span>
                  <h3 className="h4 fw-bold mb-3">{item.title}</h3>
                  <p className="fs-5 text-muted mb-0">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Specialized Team - Responsive Grid */}
      {area.team && area.team.length > 0 && (
        <section className="py-5 py-lg-10">
          <div className="container">
            <div className=" align-items-center text-center mb-5 g-4 reveal-up">
              <div className="mb-4 mb-lg-0">
                <p className="text-primary text-uppercase fw-bold mb-3 tracking-widest" style={{ color: '#996515 !important' }}>Our Specialists</p>
                <h2 className="display-4 fw-bold mb-0">Legal Professionals</h2>
              </div>
              <div className=" text-center">
                <p className="text-muted fs-5 mb-0 mt-2" >Meet the subject matter experts dedicated to providing excellence in {area.title}.</p>
              </div>
            </div>

            <div className="row g-4 g-xl-5">
              {area.team.map((member, index) => (
                <div key={index} className={`col-xl-4 col-md-6 reveal-up ${['', 'delay-1', 'delay-2'][index % 3]}`.trim()}>
                  <Link href={`/team/${member.slug}`} className="text-decoration-none group d-block h-100">
                    <div className="card border-0 shadow-sm h-100 overflow-hidden hover-lift transition-all bg-light rounded-4">
                      <div className="position-relative" style={{ height: '400px' }}>
                        {member.photo ? (
                          <Image src={urlFor(member.photo).url()} alt={member.name} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover" />
                        ) : (
                          <div className="bg-secondary w-100 h-100 d-flex align-items-center justify-content-center text-white opacity-25">
                            <i className="fa-solid fa-user-tie fs-1"></i>
                          </div>
                        )}
                        <div className="card-overlay-fancy"></div>
                      </div>
                      <div className="card-body p-4 p-xl-5 text-center position-relative">
                        <h3 className="h3 fw-bold mb-2 text-dark group-hover-golden transition-all">{member.name}</h3>
                        <p className="text-primary small fw-bold text-uppercase mb-4 tracking-wider" style={{ color: '#996515 !important' }}>{member.position}</p>
                        <div className="text-muted fs-6 line-clamp-3 mb-0">
                           {member.bio ? (
                             <PortableText value={member.bio} />
                           ) : (
                             <p>Expert legal professional providing precision-driven solutions and strategic advocacy.</p>
                           )}
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 4: Related Case Studies */}
      {area.relatedCaseStudies && area.relatedCaseStudies.length > 0 && (
        <section className="py-5 py-lg-10 bg-light">
          <div className="container">
            <div className="text-center mb-5 reveal-up">
              <p className="text-golden fw-bold text-uppercase mb-3 tracking-widest">Proven Results</p>
              <h2 className="display-4 fw-bold mb-0">Related Case Studies</h2>
              <div className="mx-auto mt-4 mb-4" style={{ width: '80px', height: '4px', backgroundColor: '#996515' }}></div>
              <p className="lead text-muted fs-4">Representative matters handled by our firm in {area.title}.</p>
            </div>

            <div className="row g-4 g-xl-5 justify-content-center">
              {area.relatedCaseStudies.map((cs, index) => (
                <div key={cs.slug || index} className={`col-md-6 col-lg-4 reveal-up ${['', 'delay-1', 'delay-2'][index % 3]}`.trim()}>
                  <div className="card h-100 border-0 shadow-sm overflow-hidden hover-lift transition-all bg-white rounded-4">
                    <div className="position-relative" style={{ height: '240px' }}>
                      {cs.image ? (
                        <Image src={urlFor(cs.image).url()} alt={cs.title} fill sizes="(max-width: 768px) 100vw, (max-width: 992px) 50vw, 33vw" className="object-cover" />
                      ) : (
                        <div className="bg-secondary w-100 h-100 d-flex align-items-center justify-content-center text-white opacity-25">No Image</div>
                      )}
                      {cs.clientIndustry && (
                        <div className="position-absolute bottom-0 start-0 m-3">
                          <span className="badge bg-primary text-uppercase px-3 py-2">{cs.clientIndustry}</span>
                        </div>
                      )}
                    </div>
                    <div className="card-body p-4 d-flex flex-column">
                      <h3 className="h5 fw-bold mb-3">{cs.title}</h3>
                      {cs.summary && (
                        <p className="card-text text-muted small line-clamp-3 mb-4">{cs.summary}</p>
                      )}
                      <Link href={`/case-studies/${cs.slug}`} className="btn btn-sm btn-outline-primary fw-bold mt-auto align-self-start">
                        View Case Study <span className="btn-arrow">&rarr;</span>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 5: Frequently Asked Questions */}
      {faqs.length > 0 && (
        <section className="py-5 py-lg-10 bg-white">
          <div className="container">
            <div className="row justify-content-center text-center mb-5 reveal-up">
              <div className="col-xl-8">
                <p className="text-golden fw-bold text-uppercase mb-3 tracking-widest">Legal Guidance</p>
                <h2 className="display-4 fw-bold">Frequently Asked Questions</h2>
                <div className="mx-auto mt-4 mb-4" style={{ width: '80px', height: '4px', backgroundColor: '#996515' }}></div>
              </div>
            </div>

            <div className="row justify-content-center reveal-up delay-1">
              <div className="col-lg-9">
                <div className="accordion" id="practiceAreaFaqAccordion">
                  {faqs.map((faq, index) => {
                    const headingId = `faq-heading-${index}`;
                    const collapseId = `faq-collapse-${index}`;
                    return (
                      <div key={index} className="accordion-item border-0 shadow-sm mb-3 rounded-4 overflow-hidden">
                        <h3 className="accordion-header" id={headingId}>
                          <button
                            className={index === 0 ? 'accordion-button fw-bold fs-5 p-4' : 'accordion-button collapsed fw-bold fs-5 p-4'}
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
                          data-bs-parent="#practiceAreaFaqAccordion"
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
      )}

      {/* CTA Section - Command Authority */}
      <section className="py-5 py-lg-12 bg-dark text-white text-center position-relative overflow-hidden">
        <div className="position-absolute top-0 start-0 w-100 h-100 opacity-25" style={{ 
          backgroundImage: 'radial-gradient(#996515 2px, transparent 2px)',
          backgroundSize: '40px 40px'
        }}></div>
        <div className="container position-relative z-index-1 py-5">
          <div className="row justify-content-center">
            <div className="col-xl-8 col-lg-10">
              <h2 className="display-3 fw-bold mb-4 reveal-up">Establish Your Legal Foundation Today</h2>
              <p className="lead mb-5 fs-3 opacity-75 reveal-up delay-1">
                Contact our {area.title.toLowerCase()} specialists for an authoritative assessment of your legal position.
              </p>
              <div className="reveal-up delay-2">
                <Link href="/contact" className="btn btn-primary btn-lg px-5 py-4 fw-bold rounded-pill shadow-lg text-uppercase tracking-widest hover-scale transition-all">
                  Book a Consultation
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <style dangerouslySetInnerHTML={{ __html: `
        .py-lg-10 { padding-top: 8rem !important; padding-bottom: 8rem !important; }
        .py-lg-12 { padding-top: 10rem !important; padding-bottom: 10rem !important; }
        .tracking-widest { letter-spacing: 0.25em; }
        .text-golden { color: #996515 !important; }
        .hover-lift-lg:hover { transform: translateY(-15px); }
        .hover-scale:hover { transform: scale(1.05); }
        .group:hover .group-hover-golden { color: #996515 !important; }
        .z-index-2 { z-index: 2; }
        .text-shadow { text-shadow: 2px 2px 10px rgba(0,0,0,0.5); }
        .service-prose h2 { font-size: 1.5rem; }
        .service-prose p { margin-bottom: 2rem; }
        .card-overlay-fancy {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 100%;
          background: linear-gradient(to top, rgba(0,0,0,0.1), transparent);
          pointer-events: none;
        }
      ` }} />
    </main>
  );
}
