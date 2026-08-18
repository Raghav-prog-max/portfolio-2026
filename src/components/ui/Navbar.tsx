"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bars, Times } from "@/components/ui/Icons";
import { loadGsap, scrollToSection } from "@/lib/gsap";
import { profile } from "@/lib/content";
import { NAV_ITEMS } from "@/lib/sections";
import styles from "@/styles/ui/Navbar.module.css";

function getIST() {
  return new Date()
    .toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    })
    .toUpperCase();
}

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [time, setTime] = useState(""); // empty on SSR — avoids hydration mismatch
  const [onIntro, setOnIntro] = useState(isHome);
  const [onDark, setOnDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const lastY = useRef(0);
  const hidden = useRef(false);
  const stopTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    setTime(getIST());
    const id = setInterval(() => setTime(getIST()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const scroller: HTMLElement | Window =
      (isHome && document.querySelector("main")) || window;
    const vh = window.innerHeight;

    // GSAP arrives asynchronously; until it does the navbar simply never hides,
    // which is the correct fallback.
    let gsapRef: Awaited<ReturnType<typeof loadGsap>> | null = null;
    loadGsap().then((g) => {
      gsapRef = g;
    });

    function showNavbar() {
      if (!hidden.current || !headerRef.current || !gsapRef) return;
      gsapRef.to(headerRef.current, { y: "0%", duration: 0.35, ease: "power2.out" });
      hidden.current = false;
    }

    function onScroll() {
      const currentY =
        scroller instanceof Window ? window.scrollY : scroller.scrollTop;
      const delta = currentY - lastY.current;

      if (isHome) {
        setOnIntro(currentY < vh * 0.8);
        // Everything from the first project slide on sits on dark artwork.
        setOnDark(Math.round(currentY / vh) >= 2);
      }

      if (delta > 8 && !hidden.current && headerRef.current && gsapRef) {
        gsapRef.to(headerRef.current, { y: "-100%", duration: 0.35, ease: "power2.inOut" });
        hidden.current = true;
      } else if (delta < -6) {
        showNavbar();
      }

      lastY.current = currentY;
      clearTimeout(stopTimer.current);
      stopTimer.current = setTimeout(showNavbar, 400);
    }

    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      clearTimeout(stopTimer.current);
    };
  }, [isHome]);

  function goToIndex(idx: number) {
    scrollToSection(idx);
  }

  return (
    <>
      <header
        ref={headerRef}
        className={`${styles.header} ${onIntro ? styles.introMode : ""} ${
          onDark ? styles.darkMode : ""
        }`}
      >
        <span className={styles.time}>INDIA TIME - {time}</span>

        <nav aria-label="Primary" className={styles.navMenu}>
          <ul className="flex gap-6 list-none m-0 p-0">
            {NAV_ITEMS.map(({ label, idx }) => (
              <li key={label}>
                {isHome ? (
                  <button
                    type="button"
                    className={styles.navLink}
                    onClick={() => goToIndex(idx)}
                  >
                    {label}
                  </button>
                ) : (
                  <Link href="/" className={styles.navLink}>
                    {label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.actions}>
          <a href={profile.resume} download className={styles.resumeLink}>
            Résumé
          </a>
          <a
            href={`mailto:${profile.email}`}
            className={`${styles.emailBtn} rounded-full text-xs font-semibold px-5 h-8`}
          >
            Email me
          </a>
        </div>

        <button
          type="button"
          className={styles.hamburger}
          onClick={() => setMenuOpen((o) => !o)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
        >
          {menuOpen ? <Times size={18} /> : <Bars size={18} />}
        </button>
      </header>

      {menuOpen && (
        <div className={styles.mobileMenu}>
          {NAV_ITEMS.map(({ label, idx }) =>
            isHome ? (
              <button
                key={label}
                type="button"
                className={styles.mobileNavLink}
                onClick={() => {
                  goToIndex(idx);
                  setMenuOpen(false);
                }}
              >
                {label}
              </button>
            ) : (
              <Link
                key={label}
                href="/"
                className={styles.mobileNavLink}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </Link>
            ),
          )}
          <a
            href={profile.resume}
            download
            className={styles.mobileResumeLink}
            onClick={() => setMenuOpen(false)}
          >
            Download Résumé
          </a>
          <a
            href={`mailto:${profile.email}`}
            className={styles.mobileMailLink}
            onClick={() => setMenuOpen(false)}
          >
            {profile.email}
          </a>
        </div>
      )}
    </>
  );
}

