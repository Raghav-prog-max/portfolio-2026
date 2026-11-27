"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Bars, Times } from "@/components/ui/Icons";
import { SectionLink } from "@/components/ui/SectionLink";
import { loadGsap } from "@/lib/gsap";
import { profile } from "@/lib/content";
import { NAV_ITEMS } from "@/lib/sections";
import styles from "@/styles/ui/Navbar.module.css";

/** Local time in India to the minute — a ticking seconds counter in the nav
    only pulled the eye. */
function getIST() {
  return new Date()
    .toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
    .toUpperCase();
}

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [time, setTime] = useState(""); // empty on SSR — avoids hydration mismatch
  // Transparent over the top of the page (the hero, or a case study's light
  // header), a dark glass bar everywhere else — so the links never depend on
  // whatever section happens to be underneath.
  const [solid, setSolid] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const lastY = useRef(0);
  const hidden = useRef(false);
  const stopTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const tick = () => setTime(getIST());
    // First paint right after mount, then on each minute boundary.
    let interval: ReturnType<typeof setInterval> | undefined;
    const now = setTimeout(tick, 0);
    const align = setTimeout(() => {
      tick();
      interval = setInterval(tick, 60_000);
    }, 60_000 - (Date.now() % 60_000));
    return () => {
      clearTimeout(now);
      clearTimeout(align);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const scroller: HTMLElement | Window =
      (isHome && document.querySelector("main")) || window;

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

      setSolid(currentY > 16);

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
    onScroll();
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      clearTimeout(stopTimer.current);
    };
  }, [isHome]);

  // On the home page a link scrolls the shell; elsewhere it goes to /#section.
  const hrefFor = (id: string) => (isHome ? `#${id}` : `/#${id}`);

  return (
    <>
      <header
        ref={headerRef}
        className={`${styles.header} ${solid || menuOpen ? styles.solid : ""}`}
      >
        <span className={styles.time}>INDIA TIME - {time}</span>

        <nav aria-label="Primary" className={styles.navMenu}>
          <ul className="flex gap-6 list-none m-0 p-0">
            {NAV_ITEMS.map(({ label, id }) => (
              <li key={id}>
                <SectionLink id={id} href={hrefFor(id)} className={styles.navLink}>
                  {label}
                </SectionLink>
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
          {NAV_ITEMS.map(({ label, id }) => (
            <SectionLink
              key={id}
              id={id}
              href={hrefFor(id)}
              className={styles.mobileNavLink}
              onNavigate={() => setMenuOpen(false)}
            >
              {label}
            </SectionLink>
          ))}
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

