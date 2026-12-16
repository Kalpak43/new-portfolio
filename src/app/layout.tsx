import type { Metadata, Viewport } from "next";
import "./globals.css";
import { IBM_Plex_Mono, Poppins } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import Tracker from "@/components/analytics/tracker";
import { SITE_URL } from "@/lib/site";

const poppins = Poppins({
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-poppins",
});

const IBMMono = IBM_Plex_Mono({
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-ibm-mono",
});

const description =
  "Kalpak Goshikwar is a versatile developer with expertise in frontend and backend development. With a focus on using Next.js and Tailwind CSS, Kalpak crafts dynamic web applications and intuitive user interfaces, bringing a seamless and engaging user experience to life.";

export const metadata: Metadata = {
  // Absolute base for social preview images and canonical links.
  metadataBase: new URL(SITE_URL),
  title: "Kalpak Goshikwar",
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Kalpak Goshikwar",
    title: "Kalpak Goshikwar",
    description,
  },
  twitter: { card: "summary_large_image", title: "Kalpak Goshikwar", description },
};

// Tells the browser (and its UI chrome) the page is light-only.
export const viewport: Viewport = {
  colorScheme: "only light",
  themeColor: "#edfdff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${poppins.className} ${IBMMono.variable} text-base-font`}
      >
        {children}
        <Tracker />
        <Analytics />
      </body>
    </html>
  );
}
