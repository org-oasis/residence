import { useMemo, useState } from "react";
import { galleryImages, type GalleryPhoto } from "@/data/appData";

export type GalleryCategory = "all" | GalleryPhoto["category"];

export interface GalleryFilters {
  activeCategory: GalleryCategory;
  activeApartment: string | null;
  filteredImages: readonly GalleryPhoto[];
  setCategory: (category: GalleryCategory) => void;
  setApartment: (apartmentId: string) => void;
}

/**
 * Encapsulates the gallery's two-level filter (category, then optional apartment id).
 * Pure derived state via `useMemo` — no useEffect, no setState chains.
 */
export function useGalleryFilters(): GalleryFilters {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>("all");
  const [activeApartment, setActiveApartment] = useState<string | null>(null);

  const filteredImages = useMemo<readonly GalleryPhoto[]>(() => {
    if (activeCategory === "all") return galleryImages;
    if (activeCategory !== "apartments") {
      return galleryImages.filter((img) => img.category === activeCategory);
    }
    if (!activeApartment || activeApartment === "all") {
      return galleryImages.filter((img) => img.category === "apartments");
    }
    return galleryImages.filter(
      (img) => img.category === "apartments" && img.apartment === activeApartment,
    );
  }, [activeCategory, activeApartment]);

  return {
    activeCategory,
    activeApartment,
    filteredImages,
    setCategory: (category) => {
      setActiveCategory(category);
      setActiveApartment(null);
    },
    setApartment: (apartmentId) => setActiveApartment(apartmentId),
  };
}
