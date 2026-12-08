import Link from "next/link";
import Image from "next/image";
import localFont from "next/font/local";
import { AuthProvider } from "@/context/authContext";
import "./globals.css";
import RailNav from "@/components/shell/railNav";
import MobileChrome from "@/components/shell/mobileChrome";
import ContactHost from "@/components/shell/contactHost";
import Toasts from "@/components/shell/toasts";
import municipality from "@/config/municipality";

// Anek Latin (Ek Type, SIL Open Font License), subset and self-hosted:
// one variable text face and one condensed display cut, about 50 kB together.
const anekText = localFont({
  src: "../fonts/AnekLatin-Text.woff2",
  variable: "--font-anek-text",
  weight: "400 800",
  display: "swap",
});
const anekDisplay = localFont({
  src: "../fonts/AnekLatin-Display.woff2",
  variable: "--font-anek-display",
  weight: "700",
  display: "swap",
});

export const metadata = {
  title: {
    default: `${municipality.shortName} | ${municipality.portalName}`,
    template: `%s | ${municipality.shortName}`,
  },
  description: municipality.tagline,
  icons: { icon: municipality.logo },
};

export const viewport = {
  themeColor: "#1b2559",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${anekText.variable} ${anekDisplay.variable}`}>
      <body>
        <AuthProvider>
          <div className="app-shell">
            <aside className="app-rail" aria-label="Main navigation">
              <Link href="/home" className="rail-brand">
                <span className="rail-brand-mark">
                  <Image src={municipality.logo} width={34} height={34} alt="" unoptimized />
                </span>
                <span>
                  <strong>{municipality.shortName}</strong>
                  <small>{municipality.portalName}</small>
                </span>
              </Link>
              <RailNav />
            </aside>

            <div className="app-main">
              <MobileChrome />
              <div className="page-frame">{children}</div>
              <footer className="app-footer">
                <span>
                  {municipality.name}, {municipality.district}, {municipality.state}
                </span>
                <Link href="/property-search-and-pay-tax">Search the property register</Link>
              </footer>
            </div>
          </div>
          <ContactHost />
          <Toasts />
        </AuthProvider>
      </body>
    </html>
  );
}
