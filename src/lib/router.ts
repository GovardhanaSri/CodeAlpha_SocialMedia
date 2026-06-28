import { useEffect, useState } from "react";

export type Route =
  | { name: "home" }
  | { name: "explore" }
  | { name: "profile"; userId: string }
  | { name: "settings" };

function parseHash(): Route {
  const hash = window.location.hash.replace(/^#/, "") || "/";
  if (hash === "/" || hash === "") return { name: "home" };
  if (hash === "/explore") return { name: "explore" };
  if (hash === "/settings") return { name: "settings" };
  const profileMatch = hash.match(/^\/profile\/(.+)$/);
  if (profileMatch) return { name: "profile", userId: profileMatch[1] };
  return { name: "home" };
}

export function navigate(path: string) {
  window.location.hash = path;
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(parseHash());
  useEffect(() => {
    const handler = () => setRoute(parseHash());
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);
  return route;
}
