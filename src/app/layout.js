import { Geist, Geist_Mono } from "next/font/google";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BootstrapClient from "@/components/BootstrapClient";
import MotionInit from "@/components/MotionInit";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { AREA_SERVED_HUBS } from "@/lib/structuredData";

const SITE_URL = "https://www.dcdenwigwe.com";

const legalServiceJsonLd = {
  "@context": "https://schema.org",
  "@type": ["LegalService", "Attorney"],
  name: "D. C. Denwigwe SAN and Associates",
  alternateName: "Eziefule Chambers",
  url: SITE_URL,
  logo: `${SITE_URL}/images/logoeziefule.png`,
  image: `${SITE_URL}/images/logoeziefule.png`,
  description:
    "Premier Nigerian law firm led by Senior Advocate of Nigeria Donald C. Denwigwe, SAN, providing litigation, corporate, and legal advisory services across Owerri, Port Harcourt, Lagos, and Abuja.",
  telephone: ["+2347026663957", "+2348033253970"],
  email: "denwigweowerri@gmail.com",
  address: {
    "@type": "PostalAddress",
    streetAddress: "No. 34 Works Road (Beside Madonna Model Schools, via Bala Junction)",
    addressLocality: "Owerri Municipal",
    addressRegion: "Imo State",
    addressCountry: "NG",
  },
  areaServed: AREA_SERVED_HUBS,
  knowsAbout: [
    "Election Petitions",
    "Supreme Court and Appellate Litigation",
    "Civil and Commercial Litigation",
    "Corporate and Commercial Law",
    "Constitutional and Administrative Law",
    "Banking and Finance Law",
    "Real Estate and Property Law",
    "Oil, Gas and Energy Law",
    "Alternative Dispute Resolution",
  ],
  founder: {
    "@type": "Person",
    name: "Donald C. Denwigwe, SAN",
    jobTitle: "Principal Partner",
    honorificSuffix: "SAN",
    url: `${SITE_URL}/team/denwigwe-donald-c-san`,
  },
  sameAs: [
    "https://www.linkedin.com/company/d-c-denwigwe-san-associates",
    "https://www.instagram.com/dcdenwigwe_law/",
    "https://youtube.com/@d.c.denwigwesanassociates?si=ODqmBAQxGVd47sG4",
  ],
};

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: "D. C. Denwigwe SAN & Associates | Law Firm in Owerri, Port Harcourt, Lagos & Abuja",
  description: "D. C. Denwigwe SAN and Associates is a premier Nigerian law firm led by Senior Advocate of Nigeria Donald C. Denwigwe, SAN, serving clients across Owerri, Port Harcourt, Lagos, Abuja, and nationwide.",
  keywords: "D. C. DENWIGWE SAN AND ASSOCIATES, DENWIGWE, law firm Nigeria, criminal defense lawyer Nigeria, family law attorney Port Harcourt, corporate law firm Nigeria, best lawyers in Rivers State, DENWIGWE SAN AND ASSOCIATES, Legal services Nigeria, Attorney Port Harcourt, Corporate lawyer Lagos, Litigation lawyer Abuja",
  authors: [{ name: "D. C. Denwigwe SAN and Associates" }],
  creator: "D. C. Denwigwe SAN and Associates",
  publisher: "D. C. Denwigwe SAN and Associates",
  openGraph: {
    title: "D. C. Denwigwe SAN & Associates | Law Firm in Owerri, Port Harcourt, Lagos & Abuja",
    description: "D. C. Denwigwe SAN and Associates is a premier Nigerian law firm led by Senior Advocate of Nigeria Donald C. Denwigwe, SAN, serving clients across Owerri, Port Harcourt, Lagos, Abuja, and nationwide.",
    url: SITE_URL,
    siteName: 'D. C. Denwigwe SAN and Associates',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "D. C. Denwigwe SAN & Associates | Law Firm in Owerri, Port Harcourt, Lagos & Abuja",
    description: "D. C. Denwigwe SAN and Associates is a premier Nigerian law firm led by Senior Advocate of Nigeria Donald C. Denwigwe, SAN, serving clients across Owerri, Port Harcourt, Lagos, Abuja, and nationwide.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
        <link 
          rel="stylesheet" 
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" 
          integrity="sha512-DTOQO9RWCH3ppGqcWaEA1BIZOC6xxalwEsw9c2QQeAIftl+Vegovlnee1c9QX4TctnWMn13TZye+giMm8e2LwA==" 
          crossOrigin="anonymous" 
          referrerPolicy="no-referrer"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(legalServiceJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body>
        <MotionInit />
        <Navbar />
        {children}
        <Footer />
        <BootstrapClient />
      </body>
    </html>
  );
}
