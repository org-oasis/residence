import { useMemo, useState } from "react";
import { galleryImages, type GalleryPhoto } from "@/data/appData";

export type GalleryCategory = "all" | GalleryPhoto["category"];

export function useGalleryFilters() {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>("all");
  const [activeApartment, setApartment] = useState("all");

  const filteredImages = useMemo(() => {
    if (activeCategory === "all") return galleryImages;
    return galleryImages.filter((image) =>
      image.category === activeCategory && (activeApartment === "all" || image.apartment === activeApartment),
    );
  }, [activeCategory, activeApartment]);

  return {
    activeCategory,
    activeApartment,
    filteredImages,
    setCategory: (category: GalleryCategory) => {
      setActiveCategory(category);
      setApartment("all");
    },
    setApartment,
  };
}
