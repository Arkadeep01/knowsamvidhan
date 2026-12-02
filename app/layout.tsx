import { AudioProvider } from "@/context/AudioContext";
import type { Metadata } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import CustomCursor from "@/components/cursor";
import PageViewTracker from "@/components/PageViewTracker";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-dm-sans",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  icons: {
    icon: "/image/logo.png",
  },
  title: "know Samvidhan",
  description: "Acknowledge the Constitution of India in an interactive way",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${dmSans.variable} ${playfairDisplay.variable}`}
    >
      <body className="min-h-full flex flex-col">
        <CustomCursor />
        <PageViewTracker />
        <AudioProvider>{children}</AudioProvider>
      </body>
    </html>
  );
}
