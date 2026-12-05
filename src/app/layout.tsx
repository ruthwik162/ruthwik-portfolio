import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nagaruthwik · Designer & Developer, One Prime Founder",
  description:
    "Nagaruthwik, Designer & Developer, One Prime Founder based in Hyderabad. Crafting motion-driven websites and digital products where the interface meets the code.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-white text-black font-vanga antialiased selection:bg-[#d92626] selection:text-white">
        {children}
      </body>
    </html>
  );
}
