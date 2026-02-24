import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Scrapt AI - Your Advanced Intelligence",
  description: "Answer questions, generate images, and write code with Scrapt AI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`bg-zinc-950 text-zinc-100 antialiased`}>
        {children}
      </body>
    </html>
  );
}
