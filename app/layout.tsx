import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Team Operations Brief",
  description: "Weekly operations dashboard from morning-brief standups.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
