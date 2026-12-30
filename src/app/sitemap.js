export const revalidate = 60;


import { sanityClient } from "@/lib/sanity.client";
import {
  allTeamMembersQuery,
  allArticlesQuery,
  allCaseStudiesQuery,
  allPracticeAreasQuery, // ✅ Updated to match your frontend services page query
} from "@/lib/sanity.queries";
import { sectors } from "@/data/sectors";

export default async function sitemap() {
  const baseUrl = 'https://www.dcdenwigwe.com';

  let lawyers = [];
  let articles = [];
  let caseStudies = [];
  let services = [];

  // Fetch all data in parallel
  try {
    [lawyers, articles, caseStudies, services] = await Promise.all([
      sanityClient.fetch(allTeamMembersQuery),
      sanityClient.fetch(allArticlesQuery),
      sanityClient.fetch(allCaseStudiesQuery),
      sanityClient.fetch(allPracticeAreasQuery), // ✅ Using the exact query from your frontend page
    ]);
  } catch (error) {
    console.error("Error generating sitemap entries from Sanity:", error);
  }

  // Team members
  const lawyerUrls = (lawyers || [])
    .filter((lawyer) => lawyer?.slug?.current || lawyer?.slug)
    .map((lawyer) => ({
      url: `${baseUrl}/team/${lawyer.slug?.current || lawyer.slug}`,
      lastModified: new Date(lawyer._updatedAt || new Date()),
    }));

  // Articles
  const articleUrls = (articles || [])
    .filter((article) => article?.slug?.current || article?.slug)
    .map((article) => ({
      url: `${baseUrl}/articles/${article.slug?.current || article.slug}`,
      lastModified: new Date(article._updatedAt || article.publishedAt || new Date()),
    }));

  // Case studies
  const caseStudyUrls = (caseStudies || [])
    .filter((study) => study?.slug?.current || study?.slug)
    .map((study) => ({
      url: `${baseUrl}/case-studies/${study.slug?.current || study.slug}`,
      lastModified: new Date(study._updatedAt || study.publishDate || new Date()),
    }));

  // Services / Practice Areas
  const serviceUrls = (services || [])
    .filter((service) => service?.slug?.current || service?.slug)
    .map((service) => {
      const rawSlug = service.slug?.current || service.slug;
      const canonicalSlug = rawSlug === 'due-dilligence' ? 'due-diligence' : rawSlug;
      return {
        url: `${baseUrl}/services/${canonicalSlug}`,
        lastModified: new Date(service._updatedAt || new Date()),
      };
    });

  // Industry Sectors
  const sectorUrls = sectors.map((sector) => ({
    url: `${baseUrl}/sectors/${sector.slug}`,
    lastModified: new Date(),
  }));

  // Static pages
  const staticUrls = [
    '',
    '/about',
    '/articles',
    '/case-studies',
    '/contact',
    '/sectors',
    '/services',
    '/team',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  return [
    ...staticUrls,
    ...sectorUrls,
    ...lawyerUrls,
    ...articleUrls,
    ...caseStudyUrls,
    ...serviceUrls,
  ];
}
