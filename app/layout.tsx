import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { profile } from "@/lib/cv";
import { themes } from "@/lib/palette";
import { motionScript } from "@/lib/motion-script";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

const title = `${profile.name}, ${profile.role}`;
const description =
  "Desarrollador Full Stack en Rosario, Argentina. APIs REST, SQL y frontend en TypeScript, AngularJS y React, con sistemas de gestión en producción.";

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    url: "/",
    siteName: profile.name,
    locale: "es_AR",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: themes.night,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-AR"
      data-scroll-behavior="smooth"
      className={`${archivo.variable} antialiased`}
      // The script below turns motion on before React takes over.
      data-motion="off"
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
        {children}
      </body>
    </html>
  );
}
