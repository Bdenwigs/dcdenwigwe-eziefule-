export const revalidate = 60;

import { cache } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PortableText } from '@portabletext/react';
import { sanityClient, urlFor } from '@/lib/sanity.client';
import { teamMemberBySlugQuery } from '@/lib/sanity.queries';
import { SITE_URL, buildBreadcrumbJsonLd, serializeJsonLd } from '@/lib/structuredData';

export async function generateStaticParams() {
  try {
    const members = await sanityClient.fetch(
      `*[_type == "teamMember" && !(_id in path("drafts.**")) && defined(slug.current)]{ "slug": slug.current }`
    );
    return (members || []).filter((member) => member?.slug).map((member) => ({ slug: member.slug }));
  } catch (error) {
    console.error('Error generating static params for team:', error);
    return [];
  }
}

const getLawyerBySlug = cache(async (slug) => {
  try {
    return await sanityClient.fetch(teamMemberBySlugQuery, { slug });
  } catch (error) {
    console.error("Error fetching lawyer profile:", error);
    return null;
  }
});

const extractBioExcerpt = (blocks) => {
  if (!blocks || !Array.isArray(blocks)) return '';
  const text = blocks
    .filter((block) => block?._type === 'block' && Array.isArray(block.children))
    .map((block) => block.children.map((child) => child.text || '').join(''))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return '';
  return text.length > 157 ? `${text.slice(0, 157).trim()}...` : text;
};

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const lawyer = await getLawyerBySlug(slug);

  if (!lawyer) {
    return { title: 'Team Member Not Found | D. C. Denwigwe SAN and Associates' };
  }

  const title = `${lawyer.name} | D. C. Denwigwe SAN and Associates`;
  const description =
    extractBioExcerpt(lawyer.bio) ||
    `${lawyer.name}${lawyer.position ? `, ${lawyer.position}` : ''} at D. C. Denwigwe SAN and Associates, providing trusted legal advocacy in Nigeria.`;
  const imageUrl = lawyer.photo
    ? urlFor(lawyer.photo).width(1200).height(630).url()
    : undefined;

  return {
    title,
    description,
    alternates: {
      canonical: `/team/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `/team/${slug}`,
      type: 'profile',
      ...(imageUrl ? { images: [{ url: imageUrl, alt: lawyer.name }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(imageUrl ? { images: [imageUrl] } : {}),
    },
  };
}

export default async function LawyerProfilePage({ params }) {
  const { slug } = await params;
  const lawyer = await getLawyerBySlug(slug);

  if (!lawyer) {
    return notFound();
  }

  const profileUrl = `${SITE_URL}/team/${slug}`;
  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: lawyer.name,
    ...(lawyer.position ? { jobTitle: lawyer.position } : {}),
    url: profileUrl,
    ...(lawyer.photo ? { image: urlFor(lawyer.photo).width(1200).height(630).url() } : {}),
    ...(lawyer.email ? { email: lawyer.email } : {}),
    ...(lawyer.linkedinUrl ? { sameAs: [lawyer.linkedinUrl] } : {}),
    ...(Array.isArray(lawyer.practiceAreas) && lawyer.practiceAreas.length > 0
      ? { knowsAbout: lawyer.practiceAreas }
      : {}),
    worksFor: {
      '@type': 'LegalService',
      name: 'D. C. Denwigwe SAN and Associates',
      url: SITE_URL,
    },
  };
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Team', path: '/team' },
    { name: lawyer.name, path: `/team/${slug}` },
  ]);

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(personJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(breadcrumbJsonLd),
        }}
      />
      <header className="subpage-header team">
        <div className="container p-0">
          <Link href="/team" className="text-white opacity-75 text-decoration-none small mb-3 d-inline-block hover-primary hero-reveal">&larr; Back to Team</Link>
          <h1 className="display-4 fw-bold hero-reveal hero-delay-1">{lawyer.name}</h1>
          <p className="lead opacity-75 hero-reveal hero-delay-2">{lawyer.position}</p>
        </div>
      </header>

      <section className="container p-0 py-5">
        <div className="row g-5">
          {/* Left Column: Image and Basic Info */}
          <div className="col-lg-4 reveal-left">
            <div className="card border-0 shadow-sm overflow-hidden mb-4">
              <div className="position-relative" style={{ height: '450px' }}>
                {lawyer.photo ? (
                  <Image src={urlFor(lawyer.photo).url()} alt={lawyer.name} fill sizes="(max-width: 992px) 100vw, 33vw" priority className="object-cover" />
                ) : (
                  <div className="bg-secondary w-100 h-100 d-flex align-items-center justify-content-center text-white">No Photo</div>
                )}
              </div>
              <div className="card-body p-4 bg-light">
                <div className="mb-3">
                  <h2 className="h6 text-uppercase fw-bold text-muted mb-2">Email</h2>
                  <p className="mb-0 small"><a href={`mailto:${lawyer.email}`} className="text-primary text-decoration-none">{lawyer.email}</a></p>
                </div>
                {lawyer.linkedinUrl && (
                  <div className="mb-0">
                    <h2 className="h6 text-uppercase fw-bold text-muted mb-2">LinkedIn</h2>
                    <p className="mb-0 small"><a href={lawyer.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-primary text-decoration-none">View Profile</a></p>
                  </div>
                )}
              </div>
            </div>

            {lawyer.practiceAreas && (
              <div className="bg-white p-4 rounded shadow-sm border mb-4">
                <h2 className="h5 fw-bold mb-3 text-primary border-bottom pb-2">Practice Areas</h2>
                <ul className="list-unstyled mb-0">
                  {lawyer.practiceAreas.map((area, i) => (
                    <li key={i} className="mb-2 d-flex align-items-center">
                      <i className="fa-solid fa-check text-primary me-2 small"></i>
                      <span className="small fw-semibold">{area}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Column: Bio and Details */}
          <div className="col-lg-8 reveal-right delay-1">
            <div className="bg-white p-5 rounded shadow-sm border h-100">
              {lawyer.bio && (
                <div className="mb-5">
                  <h2 className="h4 fw-bold mb-4 text-primary">Biography</h2>
                  <div className="content-readable text-muted">
                    <PortableText value={lawyer.bio} />
                  </div>
                </div>
              )}

              <div className="row g-4">
                {lawyer.qualifications && (
                  <div className="col-md-6">
                    <h2 className="h5 fw-bold mb-3 text-primary border-bottom pb-2">Qualifications</h2>
                    <ul className="ps-3 mb-0 small text-muted">
                      {lawyer.qualifications.map((q, i) => <li key={i} className="mb-1">{q}</li>)}
                    </ul>
                  </div>
                )}
                {lawyer.memberships && (
                  <div className="col-md-6">
                    <h2 className="h5 fw-bold mb-3 text-primary border-bottom pb-2">Memberships</h2>
                    <ul className="ps-3 mb-0 small text-muted">
                      {lawyer.memberships.map((m, i) => <li key={i} className="mb-1">{m}</li>)}
                    </ul>
                  </div>
                )}
              </div>

              {lawyer.yearsOfExperience && (
                <div className="mt-5 pt-4 border-top">
                  <p className="mb-0 fs-5">
                    <strong>Experience:</strong> <span className="text-primary">{lawyer.yearsOfExperience}+ Years</span> of specialized legal practice.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
