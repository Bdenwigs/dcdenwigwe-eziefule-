export const revalidate = 60;

import ArticlesClient from "@/components/ArticlesClient";
import { sanityClient } from "@/lib/sanity.client";
import { allArticlesQuery } from "@/lib/sanity.queries";

export const metadata = {
  title: "Legal Articles & Insights | D. C. Denwigwe SAN & Associates",
  description:
    "Read legal articles, commentary, and expert insights on Nigerian law, election petitions, litigation, and corporate practice from D. C. Denwigwe SAN and Associates across Owerri, Port Harcourt, Lagos, and Abuja.",
  alternates: {
    canonical: "/articles",
  },
  openGraph: {
    title: "Legal Articles & Insights | D. C. Denwigwe SAN & Associates",
    description:
      "Read legal articles, commentary, and expert insights on Nigerian law, election petitions, litigation, and corporate practice from D. C. Denwigwe SAN and Associates across Owerri, Port Harcourt, Lagos, and Abuja.",
    url: "/articles",
    type: "website",
  },
};

export default async function ArticlesPage() {
  let articles = [];
  try {
    articles = await sanityClient.fetch(allArticlesQuery);
  } catch (error) {
    console.error("Error fetching articles:", error);
  }

  return <ArticlesClient initialArticles={articles || []} />;
}
