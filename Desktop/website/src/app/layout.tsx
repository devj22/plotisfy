import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import FloatingWhatsApp from "@/components/layout/FloatingWhatsApp";
import { DEFAULT_OG_IMAGE, SITE_URL } from "@/lib/seo";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

const DEFAULT_TITLE = "Land for Sale in Panvel & Khalapur-Khopoli | Plotzify";
const DEFAULT_DESCRIPTION =
  "Verified R-Zone and NA plots near Navi Mumbai Airport and the Mumbai–Pune Expressway. Clear title, road access, site visits arranged.";

export const metadata: Metadata = {
  title: {
    default: DEFAULT_TITLE,
    // Page titles must not include the brand themselves; see cleanTitle().
    template: "%s | Plotzify",
  },
  description: DEFAULT_DESCRIPTION,
  authors: [{ name: "Plotzify" }],
  creator: "Plotzify",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "Plotzify",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} h-full antialiased`}>
      <head>
        {/*
          Google tag (gtag.js) - Google Analytics G-9G2ZJGJEKR + Google Ads AW-18224971112.
          The small inline queue is set up immediately, so conversion events
          sent before gtag.js arrives are kept in dataLayer and sent once it
          loads. The library itself loads after the page (lazyOnload) so it
          doesn't compete with the page's main content.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-9G2ZJGJEKR');
              gtag('config', 'AW-18224971112');
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-off-white">
        {children}
        <FloatingWhatsApp />
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-9G2ZJGJEKR" strategy="lazyOnload" />
      </body>
    </html>
  );
}
