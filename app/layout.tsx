import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = "https://subhawk.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "SubHawk — Subdomain takeover scanner",
  description:
    "Scan your own domains for dangling CNAMEs, abandoned cloud services, and subdomain takeover risks in seconds. DNS-only, permission-first, no exploitation.",
  keywords: [
    "subdomain takeover",
    "dangling cname",
    "dns security",
    "reconnaissance",
    "bug bounty",
    "cybersecurity",
  ],
  authors: [{ name: "Sharat S Unnithan" }],
  creator: "Sharat S Unnithan",
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "SubHawk",
    title: "SubHawk — Subdomain takeover scanner",
    description:
      "Catch dangling subdomains before someone else does. Fast DNS checks, provider fingerprinting, and clear verdicts.",
  },
  twitter: {
    card: "summary_large_image",
    title: "SubHawk — Subdomain takeover scanner",
    description:
      "Catch dangling subdomains before someone else does. Fast DNS checks, provider fingerprinting, and clear verdicts.",
  },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#f5f0e2",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
