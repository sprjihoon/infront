"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DEFAULT_HERO, type HeroSlide } from "@/lib/home-hero";

const TONE_CLASS: Record<HeroSlide["tone"], string> = {
  amber: "bg-amber-400 text-gray-900",
  ink: "bg-gray-900 text-white",
  white: "bg-white text-gray-900 shadow-sm",
};

const BUTTON_CLASS: Record<HeroSlide["tone"], string> = {
  amber: "bg-gray-900 text-white",
  ink: "bg-amber-400 text-gray-900",
  white: "bg-gray-900 text-white",
};

export default function HeroBanner() {
  const [slides, setSlides] = useState<HeroSlide[]>(DEFAULT_HERO);
  const [index, setIndex] = useState(0);
  const [touchX, setTouchX] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/home/hero")
      .then((res) => res.json())
      .then((data: { slides?: HeroSlide[] }) => {
        if (!cancelled && Array.isArray(data.slides) && data.slides.length === 3) {
          setSlides(data.slides);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [slides.length, index]);

  const slide = slides[index] ?? slides[0];
  const onImage = Boolean(slide.imageUrl);

  function go(next: number) {
    const count = slides.length;
    setIndex((next + count) % count);
  }

  return (
    <section aria-roledescription="carousel" aria-label="메인 배너" className="space-y-2">
      <div
        className={`rounded-2xl px-4 py-5 ${onImage ? "text-white" : TONE_CLASS[slide.tone]}`}
        style={
          onImage
            ? {
                backgroundImage: `linear-gradient(rgba(17,24,39,.45), rgba(17,24,39,.55)), url("${slide.imageUrl}")`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : undefined
        }
        onTouchStart={(event) => setTouchX(event.changedTouches[0]?.clientX ?? null)}
        onTouchEnd={(event) => {
          if (touchX == null) return;
          const delta = (event.changedTouches[0]?.clientX ?? touchX) - touchX;
          if (delta > 40) go(index - 1);
          if (delta < -40) go(index + 1);
          setTouchX(null);
        }}
      >
        <p className="text-base font-bold leading-snug">{slide.title}</p>
        <p className={`text-xs mt-2 leading-relaxed ${onImage || slide.tone === "ink" ? "text-white/80" : "text-gray-800"}`}>
          {slide.body}
        </p>
        <Link
          href={slide.href}
          className={`mt-4 flex items-center justify-center rounded-lg py-3 text-sm font-bold ${onImage ? "bg-white text-gray-900" : BUTTON_CLASS[slide.tone]}`}
        >
          {slide.cta}
        </Link>
      </div>
      <div className="flex justify-center gap-1.5">
        {slides.map((_, dot) => (
          <button
            key={dot}
            type="button"
            aria-label={`${dot + 1}번째 배너`}
            aria-current={dot === index}
            onClick={() => go(dot)}
            className="inline-flex h-11 w-11 items-center justify-center"
          >
            <span className={`h-1.5 rounded-full ${dot === index ? "w-5 bg-gray-900" : "w-1.5 bg-gray-300"}`} />
          </button>
        ))}
      </div>
    </section>
  );
}
