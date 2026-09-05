import type { Metadata } from "next";
import "./globals.css";

import { TopProgressBar } from "./components/top-progress-bar";
import { SmoothScrolling } from "./components/smooth-scrolling";

export const metadata: Metadata = {
  title: "OnePath Admin - Command Center",
  description: "Secure administrator dashboard for OnePath Lab",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="color-scheme" content="light" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&family=Syne:wght@400..800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <TopProgressBar />
        <SmoothScrolling>
          {children}
        </SmoothScrolling>
      </body>
    </html>
  );
}