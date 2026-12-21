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

const SITE_URL = "https://www.dcdenwigwe.com";

const legalServiceJsonLd = {
  "@context": "https://schema.org",
  "@type": "LegalService",
  name: "D. C. Denwigwe SAN and Associates",
  alternateName: "Eziefule Chambers",
  url: SITE_URL,
  logo: `${SITE_URL}/images/logoeziefule.png`,
  image: `${SITE_URL}/images/logoeziefule.png`,
  description:
    "Professional Legal services by D. C. DENWIGWE SAN AND ASSOCIATES. Expert advocacy in criminal defense, family law, corporate law, and more across Nigeria.",
  telephone: ["+234 702 666 3957", "+234 803 325 3970"],
  email: "contact@dcdenwigwe.com",
  address: {
    "@type": "PostalAddress",
    streetAddress: "No. 34 Works Road (Beside Madonna Model Schools, via Bala Junction)",
    addressLocality: "Owerri Municipal",
    addressRegion: "Imo State",
    addressCountry: "NG",
  },
  areaServed: {
    "@type": "Country",
    name: "Nigeria",
  },
  founder: {
    "@type": "Person",
    name: "D.C. Denwigwe SAN",
    jobTitle: "Principal Partner",
  },
  sameAs: [
    "https://youtube.com/@d.c.denwigwesanassociates?si=ODqmBAQxGVd47sG4",
  ],
};

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: "D. C. DENWIGWE SAN AND ASSOCIATES | Legal Excellence in Nigeria",
  description: "Professional Legal services by D. C. DENWIGWE SAN AND ASSOCIATES. Expert advocacy in criminal defense, family law, corporate law, and more across Nigeria.",
  keywords: "D. C. DENWIGWE SAN AND ASSOCIATES, DENWIGWE, law firm Nigeria, criminal defense lawyer Nigeria, family law attorney Port Harcourt, corporate law firm Nigeria, best lawyers in Rivers State, DENWIGWE SAN AND ASSOCIATES, Legal services Nigeria, Attorney Port Harcourt, Corporate lawyer Lagos, Litigation lawyer Abuja",
  authors: [{ name: "D. C. DENWIGWE SAN AND ASSOCIATES" }],
  creator: "D. C. DENWIGWE SAN AND ASSOCIATES",
  publisher: "D. C. DENWIGWE SAN AND ASSOCIATES",
  openGraph: {
    title: "D. C. DENWIGWE SAN AND ASSOCIATES | Legal Excellence in Nigeria",
    description: "Professional Legal services by D. C. DENWIGWE SAN AND ASSOCIATES. Expert advocacy in criminal defense, family law, corporate law, and more across Nigeria.",
    url: SITE_URL,
    siteName: 'D. C. DENWIGWE SAN AND ASSOCIATES',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "D. C. DENWIGWE SAN AND ASSOCIATES | Legal Excellence in Nigeria",
    description: "Professional Legal services by D. C. DENWIGWE SAN AND ASSOCIATES. Expert advocacy in criminal defense, family law, corporate law, and more across Nigeria.",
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
