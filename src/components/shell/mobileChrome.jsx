"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/icon/icon";
import { useAuth } from "@/context/authContext";
import municipality from "@/config/municipality";
import { navigation, isActiveRoute } from "./navigation";

// Phone-only chrome: brand bar on top, four-tab bar within thumb reach.
export default function MobileChrome() {
  const pathname = usePathname();
  const { isAuthenticated, logout, setShowContactUsModal } = useAuth();

  return (
    <>
      <header className="mobile-bar">
        <Link href="/home" className="mobile-bar-brand">
          <Image src={municipality.logo} width={34} height={34} alt="" unoptimized />
          <strong>{municipality.shortName}</strong>
        </Link>
        <div className="mobile-bar-actions">
          <button type="button" onClick={() => setShowContactUsModal(true)} aria-label="Contact the office">
            <Icon name="help" size={22} />
          </button>
          {isAuthenticated ? (
            <button type="button" onClick={logout} aria-label="Sign out">
              <Icon name="user" size={22} />
            </button>
          ) : (
            <Link href="/login" aria-label="Staff sign in">
              <Icon name="user" size={22} />
            </Link>
          )}
        </div>
      </header>

      <nav className="tab-bar" aria-label="Main navigation">
        {navigation.map((item) => {
          const active = isActiveRoute(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={active ? "is-active" : undefined}
              aria-current={active ? "page" : undefined}
            >
              <Icon name={item.icon} size={22} />
              {item.short || item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
