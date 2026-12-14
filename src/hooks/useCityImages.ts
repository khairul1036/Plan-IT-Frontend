"use client";

import { useEffect, useState } from "react";
import { request } from "@/lib/api/client";
import type { City } from "@/lib/types";

let cache: Record<string, string> | null = null;

let pending: Promise<Record<string, string>> | undefined;

export function loadCityImages() {
  if (cache) return Promise.resolve(cache);
  return pending ??= request<{ cities: City[] }>("/cities", { query: { limit: 100 } })
    .then(({ cities }) => {
      cache = Object.fromEntries((cities ?? []).map(c => [c.name.toLowerCase(), c.image_url || c.city_img_url || ""]));
      return cache;
    })
    .finally(() => { pending = undefined; });
}

/** Map of lower-cased city name → image URL, loaded once per session. */
export function useCityImages() {
  const [map, setMap] = useState<Record<string, string>>(cache ?? {});
  useEffect(() => {
    loadCityImages().then(setMap).catch(() => {});
  }, []);
  return map;
}
