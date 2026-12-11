import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Toaster } from "sonner";
import { LanguageProvider } from "@/lib/i18n/context";
import { themeCssVars } from "@/lib/theme";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Paulo Mantilla — Desarrollador Web & Ingeniero de Software",
  description:
    "Hola, soy Paulo Mantilla, Ingeniero de Software especializado en desarrollo de aplicaciones web modernas y escalables con React, Next.js, TypeScript y más.",
  keywords: [
    "Paulo Mantilla",
    "Desarrollador Web",
    "Ingeniero de Software",
    "React",
    "Next.js",
    "TypeScript",
    "Laravel",
    "Spring Boot",
    "Portafolio",
  ],
  authors: [{ name: "Paulo Mantilla", url: "https://paulomantilla.dev" }],
  creator: "Paulo Mantilla",
  metadataBase: new URL("https://paulomantilla.dev"),
  openGraph: {
    type: "website",
    locale: "es_MX",
    url: "https://paulomantilla.dev",
    title: "Paulo Mantilla — Desarrollador Web & Ingeniero de Software",
    description:
      "Hola, soy Paulo Mantilla, Ingeniero de Software especializado en desarrollo de aplicaciones web modernas y escalables.",
    siteName: "Paulo Mantilla",
    images: [
      {
        url: "/og-image.avif",
        width: 1200,
        height: 630,
        alt: "Paulo Mantilla — Desarrollador Web",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Paulo Mantilla — Desarrollador Web & Ingeniero de Software",
    description:
      "Hola, soy Paulo Mantilla, Ingeniero de Software especializado en desarrollo de aplicaciones web modernas y escalables.",
    images: ["/og-image.avif"],
  },
  icons: {
    icon: [
      { url: "/logopink.svg", sizes: "any" },
      { url: "/logopink.svg", type: "image/svg+xml" },
    ],
    shortcut: "/logopink.svg",
    apple: "/logopink.svg",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      style={themeCssVars}
      className={`${geistSans.variable} ${geistMono.variable} h-full bg-black antialiased`}
    >
      <body className="min-h-full flex flex-col bg-black">
        <LanguageProvider>
          <Navbar />
          {children}
          <Footer />
        </LanguageProvider>
        <Toaster
          theme="dark"
          position="top-center"
          toastOptions={{
            style: {
              background: "#111",
              border: "1px solid #222",
              color: "#fff",
            },
            classNames: {
              success: "border-[#2CFF68]/30",
              error: "border-red-500/30",
            },
          }}
        />
      </body>
    </html>
  );
}
