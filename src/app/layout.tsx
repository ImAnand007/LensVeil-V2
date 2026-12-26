import type { Metadata } from "next";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "LensVeil | Local Portrait Gallery Demo",
  robots: { index: false, follow: false },
  description:
    "Explore sample portraits, local image similarity, and interactive frosted glass effects. This demo provides no access control.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen font-sans antialiased selection:bg-indigo-500/30 selection:text-indigo-200">
        <SmoothScrollProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
