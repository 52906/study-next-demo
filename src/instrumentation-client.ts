import posthog from "posthog-js";
import {
  AB_HERO_COOKIE,
  AB_HERO_EXPERIMENT,
  AB_HERO_SUPER_PROPERTIES,
  parseHeroVariant,
} from "@/lib/ab-testing";

function readCookie(name: string): string | null {
  const row = document.cookie
    .split("; ")
    .find((part) => part.startsWith(`${name}=`));
  return row ? decodeURIComponent(row.slice(name.length + 1)) : null;
}

function isHomePath(pathname: string): boolean {
  const normalized = pathname.replace(/\/$/, "") || "/";
  return normalized === "/zh" || normalized === "/en";
}

function captureHeroExposure(
  client: Window["posthog"],
  pathname = window.location.pathname,
) {
  if (!isHomePath(pathname)) {
    return;
  }

  const variant = parseHeroVariant(readCookie(AB_HERO_COOKIE));
  if (!variant) {
    return;
  }

  client.register({
    [AB_HERO_SUPER_PROPERTIES.experiment]: AB_HERO_EXPERIMENT,
    [AB_HERO_SUPER_PROPERTIES.variant]: variant,
  });
  client.capture("experiment_exposure", {
    experiment: AB_HERO_EXPERIMENT,
    variant,
    path: pathname,
  });
}

posthog.init(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN!, {
  api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  defaults: "2026-05-30",
  loaded: () => {
    window.posthog = posthog;
    captureHeroExposure(posthog);
  },
});

window.posthog = posthog;

export function onRouterTransitionStart(url: string) {
  const pathname = new URL(url, window.location.origin).pathname;
  if (!window.posthog) {
    return;
  }
  captureHeroExposure(window.posthog, pathname);
}
