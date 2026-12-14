import {
  Building2,
  Landmark,
  Baby,
  Map,
  UtensilsCrossed,
  Trees,
  Drama,
  ShoppingBag,
  Flower2,
  Martini,
  MapPin,
  type LucideIcon,
} from "lucide-react";

export type CategoryStyle = { top: string; bottom: string; icon: LucideIcon };

// Matches the PlanIT app's two-tone placeholder banners used when a venue has no photo.
const STYLES: Record<string, CategoryStyle> = {
  "Sights & Landmarks": { top: "#1f3a5f", bottom: "#1b4d8f", icon: Building2 },
  "Museums & Culture": { top: "#3b2f5c", bottom: "#5b4a8b", icon: Landmark },
  "Family & Kids": { top: "#7a4b12", bottom: "#d98b2b", icon: Baby },
  "Tours & Experiences": { top: "#1d5275", bottom: "#2a80b9", icon: Map },
  "Food & Drink": { top: "#7a2e1d", bottom: "#c4553a", icon: UtensilsCrossed },
  "Nature & Outdoors": { top: "#24502f", bottom: "#3f8a50", icon: Trees },
  Entertainment: { top: "#5c1f4a", bottom: "#a23b7e", icon: Drama },
  Shopping: { top: "#5a3d1f", bottom: "#9c6b3a", icon: ShoppingBag },
  "Wellness & Spa": { top: "#2f5a5c", bottom: "#4e9a8f", icon: Flower2 },
  Nightlife: { top: "#1c1c3a", bottom: "#3d3d7a", icon: Martini },
};

const FALLBACK: CategoryStyle = { top: "#1b4d8f", bottom: "#f47856", icon: MapPin };

export const CATEGORY_NAMES = [
  "Sights & Landmarks",
  "Museums & Culture",
  "Family & Kids",
  "Tours & Experiences",
  "Food & Drink",
  "Nature & Outdoors",
  "Entertainment",
  "Shopping",
  "Wellness & Spa",
  "Nightlife",
  "Other",
];

export function categoryStyle(category?: string | null): CategoryStyle {
  return (category && STYLES[category]) || FALLBACK;
}
