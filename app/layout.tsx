import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/components/language";

export const metadata: Metadata = {
  title: "Andima MID",
  description: "Aplikasi Andima MID",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id">
      <body><LanguageProvider>{children}</LanguageProvider></body>
    </html>
  );
}
