import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GeneWise AI",
  description: "AI-powered genomic risk screening platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}