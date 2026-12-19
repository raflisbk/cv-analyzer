export const heroTargetSelector = [
  "[data-landing-nav]",
  "[data-hero-live]",
  "[data-hero-word]",
  "[data-hero-copy]",
  "[data-hero-cta]",
  "[data-hero-object]",
  "[data-hero-sticker]",
].join(",");

export function revealHeroTargets(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>(heroTargetSelector).forEach((target) => {
    target.style.removeProperty("opacity");
    target.style.removeProperty("visibility");
    target.style.removeProperty("transform");
  });
}
