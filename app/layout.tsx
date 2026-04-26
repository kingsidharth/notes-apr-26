import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Simple Notes",
  description: "A tiny markdown note app"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
