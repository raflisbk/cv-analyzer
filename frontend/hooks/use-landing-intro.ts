import { useEffect, useLayoutEffect, useRef } from "react";
import { loadGsap } from "@/lib/gsap-loader";
import { playIntro } from "@/components/landing/intro/play-intro";
import { playHeroScroll } from "@/components/landing/intro/play-hero-scroll";
import { playHeroEntrance } from "@/components/landing/intro/play-hero-entrance";
import { lockScroll } from "@/components/landing/intro/lock-scroll";
import { revealHeroTargets } from "@/components/landing/intro/reveal-hero-targets";
import { whenDocumentVisible } from "@/components/landing/intro/when-document-visible";
import {
  hasSeenLandingIntro,
  markLandingIntroSeen,
} from "@/lib/landing-intro-session";

type IntroState = {
  cancelled: boolean;
  finished: boolean;
  failsafe: number;
  intro: ReturnType<typeof playIntro>;
  scroll: ReturnType<typeof playHeroScroll> | null;
  entrance: gsap.core.Timeline | null;
};

function finishTimeline(timeline: gsap.core.Timeline | null) {
  if (timeline && timeline.progress() < 1) {
    timeline.progress(1);
  }
  timeline?.kill();
}

function finishIntro(
  state: IntroState,
  loader: HTMLElement,
  top: () => void,
  unlock: () => void,
) {
  return () => {
    if (state.finished || state.cancelled) {
      return;
    }
    state.finished = true;
    window.clearTimeout(state.failsafe);
    finishTimeline(state.intro);
    revealHeroTargets();
    top();
    unlock();
    loader.style.display = "none";
    window.dispatchEvent(new Event("landing-intro-complete"));
  };
}

async function startAnimation(
  state: IntroState,
  loader: HTMLElement,
  hide: () => void,
  unlock: () => void,
) {
  const { gsap, ScrollTrigger } = await loadGsap();
  const hero = document.querySelector<HTMLElement>("[data-landing-hero]");
  if (!hero || state.cancelled || state.finished) {
    hide();
    return;
  }
  await Promise.all([
    document.fonts.ready,
    ...Array.from(
      document.querySelectorAll<HTMLImageElement>(
        "[data-landing-loader] img, [data-landing-hero] img",
      ),
    ).map((img) => img.decode().catch(() => undefined)),
  ]);
  if (state.cancelled || state.finished) {
    return;
  }
  window.clearTimeout(state.failsafe);
  state.failsafe = window.setTimeout(hide, 5500);
  state.intro = playIntro(gsap, loader, unlock, () => {
    hide();
    if (!state.cancelled) {
      state.scroll = playHeroScroll(gsap, hero);
      ScrollTrigger.refresh();
    }
  });
}

async function startSeenAnimation(state: IntroState) {
  const { gsap, ScrollTrigger } = await loadGsap();
  const hero = document.querySelector<HTMLElement>("[data-landing-hero]");
  if (!hero || state.cancelled) {
    return;
  }
  state.entrance = gsap.timeline();
  playHeroEntrance(state.entrance, 0);
  state.scroll = playHeroScroll(gsap, hero);
  ScrollTrigger.refresh();
}

function createIntroState(): IntroState {
  return {
    cancelled: false,
    finished: false,
    failsafe: 0,
    intro: null,
    scroll: null,
    entrance: null,
  };
}

function startSeenVisit(state: IntroState) {
  const complete = window.setTimeout(() => {
    if (!state.cancelled) {
      window.dispatchEvent(new Event("landing-intro-complete"));
    }
  }, 0);
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    void startSeenAnimation(state).catch(() => undefined);
  }
  return () => {
    state.cancelled = true;
    window.clearTimeout(complete);
    state.entrance?.kill();
    state.scroll?.kill();
  };
}

function startUnseenVisit(state: IntroState, loader: HTMLElement) {
  markLandingIntroSeen();
  const { top, unlock, restore } = lockScroll();
  const hide = finishIntro(state, loader, top, unlock);
  let stopWaiting: () => void = () => undefined;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    hide();
  } else {
    stopWaiting = whenDocumentVisible(() => {
      state.failsafe = window.setTimeout(hide, 5500);
      void startAnimation(state, loader, hide, unlock).catch(hide);
    });
  }
  return () => {
    state.cancelled = true;
    stopWaiting();
    window.clearTimeout(state.failsafe);
    restore();
    state.intro?.kill();
    state.scroll?.kill();
  };
}

export function useLandingIntro() {
  const loaderRef = useRef<HTMLDivElement>(null);
  const initiallySeen = useRef<boolean | null>(null);
  useLayoutEffect(() => {
    if (initiallySeen.current === null) {
      initiallySeen.current = hasSeenLandingIntro();
    }
    if (initiallySeen.current && loaderRef.current) {
      loaderRef.current.style.display = "none";
    }
  }, []);
  useEffect(() => {
    const loader = loaderRef.current;
    if (!loader) {
      return;
    }
    const state = createIntroState();
    return initiallySeen.current
      ? startSeenVisit(state)
      : startUnseenVisit(state, loader);
  }, []);
  return loaderRef;
}
