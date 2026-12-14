import { cacheLife } from "next/cache";
import { request } from "./client";
import type { Attraction, City, ExperienceType, Pagination } from "@/lib/types";

// Server-side, cached reads of public data (cities, attractions, experience types).

export async function getCities(): Promise<City[]> {
  "use cache";
  cacheLife("hours");
  try {
    const data = await request<{ cities: City[] }>("/cities", { query: { page: 1, limit: 100 } });
    return data.cities ?? [];
  } catch {
    return [];
  }
}

export async function getCity(name: string): Promise<City | null> {
  "use cache";
  cacheLife("hours");
  try {
    const data = await request<{ city: City }>(`/cities/${encodeURIComponent(name)}`);
    return data.city ?? null;
  } catch {
    return null;
  }
}

export type AttractionQuery = { page?: number; limit?: number; city?: string; category?: string; search?: string };

export async function getAttractions(q: AttractionQuery = {}): Promise<{ attractions: Attraction[]; pagination: Pagination | null }> {
  "use cache";
  cacheLife("minutes");
  try {
    const data = await request<{ attractions: Attraction[]; pagination: Pagination }>("/attractions", {
      query: { page: q.page ?? 1, limit: q.limit ?? 24, city: q.city, category: q.category, search: q.search },
    });
    return { attractions: data.attractions ?? [], pagination: data.pagination ?? null };
  } catch {
    return { attractions: [], pagination: null };
  }
}

export async function getAttraction(id: string): Promise<Attraction | null> {
  "use cache";
  cacheLife("minutes");
  try {
    const data = await request<{ attraction: Attraction }>(`/attractions/${encodeURIComponent(id)}`);
    return data.attraction ?? null;
  } catch {
    return null;
  }
}

export async function getExperienceTypes(): Promise<ExperienceType[]> {
  "use cache";
  cacheLife("days");
  try {
    const data = await request<{ experience_types: ExperienceType[] }>("/preferences/experience-types");
    return data.experience_types ?? [];
  } catch {
    return [];
  }
}
