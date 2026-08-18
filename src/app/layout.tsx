import type { Metadata } from "next";
import { Geist, Geist_Mono, Baloo_2, Dancing_Script } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { Navbar } from "@/components/ui/Navbar";
import { SITE_URL, SITE_NAME } from "@/lib/siteConfig";
import { profile, socials, education } from "@/lib/content";

const geistSans = Geist({ subsets: ["latin"], variable: "--font-geist-sans", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });
const baloo = Baloo_2({
  subsets: ["latin"],
  weight: ["400", "600", "800"],
  variable: "--font-baloo",
  display: "swap",
});

/* Used only by the About section's handwritten signature. */
const dancing = Dancing_Script({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-dancing",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Raghav Sharma — Full-stack developer, React and Next.js",
  description:
    "Full-stack developer building production web apps with React, Next.js, TypeScript and AI integration. Third-year CS student at Bennett University. Open to Summer 2027 internships and taking freelance projects.",
  keywords: [
    "Raghav Sharma",
    "full-stack developer",
    "React developer India",
    "Next.js developer",
    "freelance web developer Delhi NCR",
    "AI integration",
    "TypeScript",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Raghav Sharma — Full-stack developer",
    description:
      "Builds production web apps in React, Next.js and TypeScript. Recently shipped GoStudy, a catalogue and admin panel for a wholesaler in Kaithal.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Raghav Sharma — Full-stack developer",
    description:
      "Builds production web apps in React, Next.js and TypeScript. Recently shipped GoStudy, a catalogue and admin panel for a wholesaler in Kaithal.",
  },
  alternates: { canonical: SITE_URL },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  icons: {
    icon: [
      { url: "/favicons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicons/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/favicons/apple-touch-icon.png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${baloo.variable} ${dancing.variable}`}
    >
      <body className="antialiased">
        {/* Person schema so search engines can connect the name, the role and
            the profiles rather than inferring them from prose. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: SITE_NAME,
              url: SITE_URL,
              email: `mailto:${profile.email}`,
              jobTitle: profile.role,
              description: profile.summary,
              address: {
                "@type": "PostalAddress",
                addressLocality: "Greater Noida",
                addressCountry: "IN",
              },
              alumniOf: {
                "@type": "CollegeOrUniversity",
                name: education.institution,
              },
              knowsAbout: [
                "React",
                "Next.js",
                "TypeScript",
                "Node.js",
                "AI integration",
                "Distributed systems",
              ],
              sameAs: socials.map((s) => s.href),
            }),
          }}
        />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Navbar />
        {children}
        {/* The analytics script is served by Vercel's edge, so mounting it on any
            other host just 404s and logs console errors. */}
        {process.env.NEXT_PUBLIC_VERCEL_ENV ? <Analytics /> : null}
      </body>
    </html>
  );
}
