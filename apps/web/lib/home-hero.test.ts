import { describe, expect, it } from "vitest";
import { DEFAULT_HERO, normalizeHeroSlides } from "./home-hero";

describe("normalizeHeroSlides", () => {
  it("keeps three slides and drops an unsafe link or image", () => {
    const slides = normalizeHeroSlides({
      slides: [
        {
          title: "  픽업  ",
          body: "본문",
          cta: "신청",
          href: "https://evil.example",
          tone: "ink",
          imageUrl: "javascript:alert(1)",
        },
      ],
    });

    expect(slides).toHaveLength(3);
    expect(slides[0]).toMatchObject({
      title: "픽업",
      body: "본문",
      cta: "신청",
      href: DEFAULT_HERO[0].href,
      tone: "ink",
      imageUrl: "",
    });
    expect(slides[1].title).toBe(DEFAULT_HERO[1].title);
    expect(slides[2].title).toBe(DEFAULT_HERO[2].title);
  });

  it("accepts an internal path and an https image", () => {
    const slides = normalizeHeroSlides([
      {
        title: "배너",
        body: "설명",
        cta: "보기",
        href: "/send?mode=agency",
        tone: "white",
        imageUrl: "https://cdn.example.com/hero.jpg",
      },
    ]);

    expect(slides[0].href).toBe("/send?mode=agency");
    expect(slides[0].imageUrl).toBe("https://cdn.example.com/hero.jpg");
    expect(slides[0].tone).toBe("white");
  });
});
