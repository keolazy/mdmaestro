import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "./providers";

const figtree = localFont({
  src: [
    { path: "../node_modules/@astryxdesign/theme-neutral/fonts/figtree-latin-400-normal.woff2", weight: "400" },
    { path: "../node_modules/@astryxdesign/theme-neutral/fonts/figtree-latin-500-normal.woff2", weight: "500" },
    { path: "../node_modules/@astryxdesign/theme-neutral/fonts/figtree-latin-600-normal.woff2", weight: "600" },
    { path: "../node_modules/@astryxdesign/theme-neutral/fonts/figtree-latin-700-normal.woff2", weight: "700" },
  ],
  display: "swap",
  variable: "--font-figtree",
});

export const metadata: Metadata = {
  title: "MDMaestro.ai | More booked appointments for Bangkok spas",
  description:
    "MDMaestro helps Bangkok massage and health spas turn local interest into booked appointments with a practical lead follow-up system.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={figtree.variable}><Providers>{children}</Providers></body>
    </html>
  );
}
