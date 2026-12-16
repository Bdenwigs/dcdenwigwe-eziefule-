export const revalidate = 60;

import CaseStudiesClient from "@/components/CaseStudiesClient";
import { sanityClient } from "@/lib/sanity.client";
import { allCaseStudiesQuery } from "@/lib/sanity.queries";

export const metadata = {
  title: "Case Studies & Outcomes | D. C. Denwigwe SAN and Associates",
  description:
    "Explore legal case studies and client outcomes delivered by D. C. Denwigwe SAN and Associates across litigation, corporate law, and dispute resolution in Nigeria.",
  alternates: {
    canonical: "/case-studies",
  },
  openGraph: {
    title: "Case Studies & Outcomes | D. C. Denwigwe SAN and Associates",
    description:
      "Explore legal case studies and client outcomes delivered by D. C. Denwigwe SAN and Associates across litigation, corporate law, and dispute resolution in Nigeria.",
    url: "/case-studies",
    type: "website",
  },
};

export default async function CaseStudiesPage() {
  let caseStudies = [];
  try {
    caseStudies = await sanityClient.fetch(allCaseStudiesQuery);
  } catch (error) {
    console.error("Error fetching case studies:", error);
  }

  return <CaseStudiesClient initialCaseStudies={caseStudies || []} />;
}
