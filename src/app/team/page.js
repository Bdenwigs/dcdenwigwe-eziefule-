export const revalidate = 60;

import TeamClient from "@/components/TeamClient";
import { sanityClient } from "@/lib/sanity.client";
import { allTeamMembersQuery } from "@/lib/sanity.queries";

export const metadata = {
  title: "Our Legal Team | D. C. Denwigwe SAN and Associates Nigeria",
  description:
    "Meet the experienced lawyers, partners, and legal advisors at D. C. Denwigwe SAN and Associates dedicated to trusted representation across Nigeria and beyond.",
  alternates: {
    canonical: "/team",
  },
  openGraph: {
    title: "Our Legal Team | D. C. Denwigwe SAN and Associates Nigeria",
    description:
      "Meet the experienced lawyers, partners, and legal advisors at D. C. Denwigwe SAN and Associates dedicated to trusted representation across Nigeria and beyond.",
    url: "/team",
    type: "website",
  },
};

export default async function TeamPage() {
  let lawyers = [];
  try {
    lawyers = await sanityClient.fetch(allTeamMembersQuery);
  } catch (error) {
    console.error("Error fetching team members:", error);
  }

  return <TeamClient initialLawyers={lawyers || []} />;
}
