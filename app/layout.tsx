import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { isSupabaseConfigured } from "../lib/supabase";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Rwanda Bus Booking",
  description: "Book and manage bus tickets across Rwanda.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {!isSupabaseConfigured && (
          <div
            role="status"
            className="bg-amber-100 px-4 py-3 text-center text-sm text-amber-950"
          >
            Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and
            NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local or your Vercel project
            environment variables to enable booking and account features.
          </div>
        )}
        {children}
      </body>
    </html>
  );
}
