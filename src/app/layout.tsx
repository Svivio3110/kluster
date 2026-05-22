import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PwaRegistrar } from "@/components/shell/pwa";

export const metadata: Metadata = {
  title: "Kluster — WhatsApp Business CRM by rviv",
  description:
    "Multi-number WhatsApp Business CRM by rviv. Shared team inbox, broadcasts, automations and analytics.",
  applicationName: "Kluster",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Kluster",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [{ url: "/icon-192.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon-192.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#10ab74",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

const themeBootstrap = `
(function(){
  try {
    var t = localStorage.getItem('kluster-theme');
    if (!t) {
      t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    if (t === 'dark') document.documentElement.classList.add('dark');
  } catch(e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
      </head>
      <body className="h-full antialiased font-sans">
        {children}
        <PwaRegistrar />
      </body>
    </html>
  );
}
