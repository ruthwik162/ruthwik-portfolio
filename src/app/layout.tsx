
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";

const siteUrl = "https://nagaruthwik.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "Nagaruthwik Merugu — Creative Designer & Developer",
    template: "%s | Nagaruthwik Merugu",
  },

  description:
    "I'm Nagaruthwik Merugu, a creative designer and developer based in Hyderabad, India. I design distinctive digital experiences, build high-performance websites, and develop custom software for ambitious businesses.",

  applicationName: "Nagaruthwik Merugu",

  authors: [
    {
      name: "Nagaruthwik Merugu",
      url: siteUrl,
    },
  ],

  creator: "Nagaruthwik Merugu",
  publisher: "Nagaruthwik Merugu",

  keywords: [
    "Nagaruthwik Merugu",
    "Nagaruthwik",
    "Ruthwik",
    "Ruthwik Merugu",
    "Creative Designer",
    "3D Designer",
    "3D Developer",
    "Business Growth",
    "Business Stategist",
    "Creative Developer",
    "Web Designer Hyderabad",
    "Web Developer Hyderabad",
    "Freelance Web Developer India",
    "Website Design",
    "Creative Web Development",
    "Interactive Websites",
    "Motion Design",
    "GSAP Developer",
    "Next.js Developer",
    "Custom Software Development",
    "One Prime Studio",
    "Founder",
    "One Prime",
  ],

  alternates: {
    canonical: "/",
  },

  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Nagaruthwik Merugu",
    title: "Nagaruthwik Merugu | Creative Designer & Developer Based in Hyderabad ",
    description:
      "Designing distinctive digital experiences and building powerful digital products. Creative Designer & Developer based in Hyderabad, India.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Nagaruthwik Merugu  | Creative Designer & Developer Based in Hyderabad",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Nagaruthwik Merugu — Creative Designer & Developer",
    description:
      "Creative Designer & Developer. Crafting distinctive websites and digital products from Hyderabad, India.",
    images: ["/og-image.png"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  category: "technology",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${siteUrl}/#person`,
        name: "Nagaruthwik Merugu",
        url: siteUrl,
        jobTitle: "Creative Designer & Developer",
        description:
          "Creative Designer and Developer based in Hyderabad, India, building distinctive websites and digital products.",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Hyderabad",
          addressRegion: "Telangana",
          addressCountry: "IN",
        },
        knowsAbout: [
          "Web Design",
          "Creative Development",
          "UI/UX Design",
          "Next.js",
          "React",
          "GSAP Animation",
          "Custom Software Development",
          "E-commerce Development",
        ],
        affiliation: {
          "@type": "Organization",
          name: "One Prime Studio",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "Nagaruthwik Merugu",
        description:
          "Personal portfolio of Nagaruthwik Merugu, Creative Designer & Developer.",
        publisher: {
          "@id": `${siteUrl}/#person`,
        },
        inLanguage: "en-IN",
      },
    ],
  };

  return (
    <html lang="en-IN">
      <body className="bg-white text-black font-vanga antialiased selection:bg-[#d92626] selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />

        {children}

        <Analytics />
      </body>
    </html>
  );
}
