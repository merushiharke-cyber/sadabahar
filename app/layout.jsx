import { Sarpanch, Mukta } from "next/font/google";
import { resolveCountry } from "../lib/resolveCountry";
import "./globals.css";

const sarpanch = Sarpanch({
  subsets: ["latin", "devanagari"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sarpanch",
  display: "swap",
});

const body = Mukta({
  subsets: ["latin", "devanagari"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
};

export default async function RootLayout({ children }) {
  const country = await resolveCountry();

  return (
    <html lang={country.lang} className={`${sarpanch.variable} ${body.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
