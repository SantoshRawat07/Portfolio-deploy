"use client";
import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

const SOCIALS = [
  { label: "Instagram", href: "https://instagram.com/yours_suntosh" },
  { label: "LinkedIn", href: "https://linkedin.com/in/suntosh-rc-4325a525b" },
  { label: "GitHub", href: "https://github.com/SantoshRawat07" },
  { label: "Facebook", href: "https://facebook.com" },
];

/* Bubbles around the headline: position (%), size (px), delay and duration (s) */
const BUBBLES = [
  [2, 70, 14, 0, 2.4],
  [12, 15, 8, 0.7, 2.9],
  [24, 88, 22, 0.3, 3.2],
  [37, 5, 11, 1.1, 2.6],
  [49, 78, 9, 0.5, 2.2],
  [61, 20, 26, 0.9, 3.4],
  [72, 82, 13, 0.2, 2.7],
  [84, 10, 10, 1.3, 2.5],
  [93, 58, 18, 0.6, 3],
  [101, 30, 8, 1, 2.3],
];

const prefersReduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ────────────────────────────────────────────────
   Masked line: text slides up from behind a clip
──────────────────────────────────────────────── */
const MaskLine = ({ children, className = "" }) => (
  <span className={`block overflow-hidden pb-[0.12em] -mb-[0.12em] ${className}`}>
    <span className="mask-inner block will-change-transform">{children}</span>
  </span>
);

/* ────────────────────────────────────────────────
   Footer
──────────────────────────────────────────────── */
const Footer = () => {
  const footerRef = useRef(null);
  const innerRef = useRef(null);
  const shadeRef = useRef(null);
  const [time, setTime] = useState("");
  const pathname = usePathname();

  // Kathmandu local time
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kathmandu",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer || prefersReduced()) return;

    const ctx = gsap.context(() => {
      /* 1. Curtain reveal: footer content sits under the contact section
            and slides into place as you scroll, settling at the page bottom. */
      gsap.fromTo(
        innerRef.current,
        { yPercent: -18, scale: 0.97, transformOrigin: "50% 100%" },
        {
          yPercent: 0,
          scale: 1,
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: footer,
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.8, // eases toward the scroll position instead of snapping
          },
        }
      );
      gsap.fromTo(
        shadeRef.current,
        { opacity: 0.6 },
        {
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: footer,
            start: "top bottom",
            end: "center bottom",
            scrub: 0.8,
          },
        }
      );

      /* 2. Masked text reveal — lines slide up with a slight tilt */
      gsap.fromTo(
        ".mask-inner",
        { yPercent: 115, rotate: 4, transformOrigin: "0% 100%" },
        {
          yPercent: 0,
          rotate: 0,
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.12,
          scrollTrigger: {
            trigger: ".cta-block",
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        }
      );

      /* 3. Divider line draws across, then small items fade up */
      gsap.fromTo(
        ".draw-line",
        { scaleX: 0, transformOrigin: "0% 50%" },
        {
          scaleX: 1,
          duration: 1.4,
          ease: "power3.inOut",
          scrollTrigger: { trigger: ".cta-block", start: "top 80%" },
        }
      );
      gsap.fromTo(
        ".fade-up",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: { trigger: ".bottom-bar", start: "top 95%" },
        }
      );
    }, footer);

    // Images loading later change the page height, so measure again.
    const refresh = () => ScrollTrigger.refresh();
    const timer = setTimeout(refresh, 1200);
    window.addEventListener("load", refresh);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
    // The footer stays mounted between pages, so rebuild its scroll triggers
    // for each page's height. Without this it stays blank on blog pages.
  }, [pathname]);

  return (
    <footer
      ref={footerRef}
      className="relative overflow-hidden bg-black font-sans text-white"
    >
      <div ref={innerRef} className="will-change-transform">
        {/* ── CTA ── */}
        <div className="cta-block px-4 pb-10 pt-16 md:px-10 md:pb-14 md:pt-24">
          <div className="idea group relative w-fit">
            {BUBBLES.map(([left, top, size, delay, duration]) => (
              <span
                key={`${left}-${top}`}
                aria-hidden="true"
                className="idea-bubble"
                style={{
                  left: `${left}%`,
                  top: `${top}%`,
                  width: size * 1.4,
                  height: size * 1.4,
                  animationDelay: `${delay}s`,
                  animationDuration: `${duration}s`,
                }}
              />
            ))}
            <h2 className="idea-text text-[clamp(2.75rem,9vw,8rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.035em]">
              <MaskLine className="transition-colors duration-500 group-hover:text-sky-100">Have an idea?</MaskLine>
              <MaskLine className="text-white/40 transition-colors duration-500 group-hover:text-sky-200/80">
                Let&apos;s build it.
              </MaskLine>
            </h2>
          </div>
        </div>

        <div
          className="draw-line mx-4 h-px origin-left bg-white/15 md:mx-10"
          aria-hidden="true"
        />

        {/* ── Bottom bar ── */}
        <div className="bottom-bar flex flex-col gap-2 px-4 pb-20 pt-3 md:flex-row md:items-center md:justify-between md:py-3 md:pl-10 md:pr-60">
          <div className="fade-up flex flex-col text-xs text-white/70 md:text-sm">
            <p>Copyright © 2026 Santosh Rawat. All rights reserved.</p>
            <p className="text-xs text-white/40">
              Kathmandu, Nepal{time && ` · ${time}`}
            </p>
          </div>

          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs font-semibold md:text-sm">
            {SOCIALS.map(({ label, href }) => (
              <li key={label} className="fade-up">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 transition-colors hover:text-[#fc7f4e]"
                >
                  {label}
                  <ArrowUpRight
                    size={13}
                    className="-translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                  />
                </a>
              </li>
            ))}
            <li className="fade-up">
              <a
                href="/#contact"
                className="group inline-flex items-center gap-1 transition-colors hover:text-[#fc7f4e]"
              >
                Contact
                <ArrowUpRight
                  size={13}
                  className="-translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                />
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Darkening shade that fades out as the footer is revealed */}
      <div
        ref={shadeRef}
        className="pointer-events-none absolute inset-0 bg-black"
        style={{ opacity: 0.6 }}
        aria-hidden="true"
      />
    </footer>
  );
};

export default Footer;