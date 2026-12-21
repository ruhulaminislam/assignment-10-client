import { Manrope, DM_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import { AssistantProvider } from "@/lib/stores/assistant-store";
import { AssistantWidget } from "@/components/assistant/assistant-widget";

const manrope = Manrope({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "Bechedaw.com — Community Marketplace for Pre-Owned Goods",
  description:
    "Buy and sell pre-owned goods in your community. Verified sellers, moderated listings, and secure payments.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[var(--brand-ivory)] text-[var(--brand-charcoal)]">
        <AssistantProvider>
          {children}
          <AssistantWidget />
          <Toaster
            position="bottom-right"
            richColors
            closeButton
            theme="light"
          />
        </AssistantProvider>
      </body>
    </html>
  );
}
