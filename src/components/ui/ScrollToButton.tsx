"use client";

import type { ReactNode } from "react";
import { scrollToSection } from "@/lib/gsap";

/** Tiny client island so an otherwise server-rendered section can scroll the shell. */
export function ScrollToButton({
  idx,
  className,
  children,
}: {
  idx: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button type="button" className={className} onClick={() => scrollToSection(idx)}>
      {children}
    </button>
  );
}
