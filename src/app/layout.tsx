import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SheEarn | Learn. Prove. Earn. Grow.",
  description: "A skills-to-income platform supporting women's economic empowerment.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
