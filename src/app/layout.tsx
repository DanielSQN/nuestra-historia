import type { Metadata, Viewport } from "next";
import "@fontsource/press-start-2p";
import "@fontsource/vt323";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nuestra Historia",
  description: "El registro de todo lo que hemos vivido juntos, en pixel art.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#1a1240",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
