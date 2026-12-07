import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { storefrontViewportScript } from "./components/storefrontViewport";
import "@fontsource-variable/manrope/wght.css";
import "./globals.css";
import "./intro.css";
import "./navigation.css";
import "./collections/collections.css";
import "./catalog/catalog.css";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  icons: {
    icon: [
      { url: `${basePath}/ego-icon-32.png`, sizes: "32x32", type: "image/png" },
      { url: `${basePath}/ego-icon.svg`, sizes: "any", type: "image/svg+xml" },
    ],
    apple: { url: `${basePath}/ego-apple-touch-icon.png`, sizes: "180x180", type: "image/png" },
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: storefrontViewportScript }} />
        {children}
      </body>
    </html>
  );
}
