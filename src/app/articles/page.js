export const revalidate = 60;

import ArticlesClient from "@/components/ArticlesClient";
import { sanityClient } from "@/lib/sanity.client";
import { allArticlesQuery } from "@/lib/sanity.queries";

export const metadata = {
  title: "Articles & Legal Insights | D. C. Denwigwe SAN and Associates",
  description:
    "Read legal articles, commentary, and expert insights on Nigerian law, litigation, and corporate practice from D. C. Denwigwe SAN and Associates in Owerri.",
  alternates: {
    canonical: "/articles",
  },
  openGraph: {
    title: "Articles & Legal Insights | D. C. Denwigwe SAN and Associates",
    description:
      "Read legal articles, commentary, and expert insights on Nigerian law, litigation, and corporate practice from D. C. Denwigwe SAN and Associates in Owerri.",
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
