import { useState, type CSSProperties } from "react";
import { Link } from "react-router";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { allApartments, galleryImages } from "@/data/appData";
import PageHero from "@/components/kit/PageHero";
import DeferredImageViewer from "@/components/kit/DeferredImageViewer";
import ResponsivePhoto from "@/components/kit/ResponsivePhoto";
import { fill, formatNumber } from "@/components/home/format";
import { useGalleryFilters, type GalleryImage } from "@/hooks/useGalleryFilters";
import { nameOf } from "@/components/kit/apartment";
import type { MetaFunction } from "react-router";
import { dictFor, isLang, DEFAULT_LANG, useLocalizedHref, type Lang } from "@/lib/i18n";
import { buildMeta } from "@/lib/seo";
import { buildBreadcrumbList } from "@/lib/jsonld";

export const meta: MetaFunction = ({ params }) => {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  const t = dictFor(lang);
  return buildMeta({
    lang,
    pathname: "/gallery",
    title: t.seo.gallery.title,
    description: t.seo.gallery.description,
    image: "/og/og-home.png",
    jsonLd: [
      buildBreadcrumbList([
        { name: t.nav.home, url: `/${lang}` },
        { name: t.nav.gallery, url: `/${lang}/gallery` },
      ]),
    ],
  });
};

const CATEGORIES = ["all", "exterior", "apartments", "proximity"] as const;
/** Jeanne d'Arc beach at sunset, as the gallery files it. */
const HERO_PHOTO = "/assets/COMMON/02-background.avif";

export default function Gallery() {
  const { t, language } = useLanguage();
  const loc = useLocalizedHref();
  const { activeCategory, activeApartment, filteredImages, setCategory, setApartment } =
    useGalleryFilters();
  const [lightbox, setLightbox] = useState<{ index: number; opener: HTMLButtonElement } | null>(null);

  // Apartment photographs carry no alt text in the data: name them after
  // their apartment and their place in the list, so every button says what it opens.
  const labelOf = (image: GalleryImage, index: number): string => {
    if (image.alt) return image.alt;
    const photo = fill(t.kit.detail.photo, {
      i: formatNumber(language, index + 1),
      n: formatNumber(language, filteredImages.length),
    });
    const apartment = "apartment" in image ? allApartments.find((a) => a.id === image.apartment) : undefined;
    return apartment ? `${nameOf(t, apartment)}, ${photo}` : photo;
  };

  const categoryLabel = (key: string): string => {
    if (key === "all") return t.gallery.filters.all;
    if (key === "exterior") return t.gallery.filters.exterior;
    if (key === "apartments") return t.gallery.filters.apartments;
    return t.gallery.filters.proximity;
  };

  const selectCategory = (category: string) => {
    setLightbox(null);
    setCategory(category);
  };
  const selectApartment = (id: string) => {
    setLightbox(null);
    setApartment(id);
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <Navbar overlay />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <PageHero
          title={t.gallery.title}
          lead={t.gallery.subtitle}
          image={HERO_PHOTO}
          chips={[fill(t.kit.count.photos, { n: galleryImages.length }), t.kit.detail.chipBeach]}
          actions={
            <Link viewTransition to={loc("/apartments")} className="btn btn--sun press">
              {t.nav.apartments}
            </Link>
          }
        />

        {/* Filters */}
        <section className="pt-14 pb-20">
          <div className="container">
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => selectCategory(category)}
                  aria-pressed={activeCategory === category}
                  className={cn(
                    "px-6 py-2 rounded-full transition-all border",
                    activeCategory === category
                      ? "bg-primary text-primary-foreground shadow-lg border-primary"
                      : "bg-muted/50 hover:bg-muted text-muted-foreground border-border",
                  )}
                >
                  {categoryLabel(category)}
                </button>
              ))}
            </div>

            {activeCategory === "apartments" && (
              <div className="flex flex-wrap justify-center gap-2 mb-8 animate-fade-in">
                <button
                  type="button"
                  onClick={() => selectApartment("all")}
                  aria-pressed={activeApartment === null || activeApartment === "all"}
                  className={cn(
                    "px-4 py-2 rounded-full transition-all text-sm border",
                    activeApartment === null || activeApartment === "all"
                      ? "bg-primary text-primary-foreground shadow-lg border-primary"
                      : "bg-muted/50 hover:bg-muted text-muted-foreground border-border",
                  )}
                >
                  {t.gallery.filters.allApartments || "All Apartments"}
                </button>
                {allApartments.map((apartment) => (
                  <button
                    key={apartment.id}
                    type="button"
                    onClick={() => selectApartment(apartment.id)}
                    aria-pressed={activeApartment === apartment.id}
                    className={cn(
                      "px-4 py-2 rounded-full transition-all text-sm border",
                      activeApartment === apartment.id
                        ? "bg-primary text-primary-foreground shadow-lg border-primary"
                        : "bg-muted/50 hover:bg-muted text-muted-foreground border-border",
                    )}
                  >
                    {apartment.type} (N°{apartment.id})
                  </button>
                ))}
              </div>
            )}

            {/* Grid */}
            <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 rv-stagger">
              {filteredImages.map((image, index) => (
                <li key={image.id} style={{ "--i": index % 4 } as CSSProperties}>
                  <button
                    type="button"
                    className="relative block w-full overflow-hidden rounded-2xl aspect-4/3 cursor-zoom-in group text-start"
                    onClick={(event) => setLightbox({ index, opener: event.currentTarget })}
                    aria-haspopup="dialog"
                  >
                    <ResponsivePhoto
                      src={image.src}
                      sizes="(min-width: 64rem) 25vw, (min-width: 48rem) 33vw, 50vw"
                      alt={labelOf(image, index)}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300 flex items-end p-4"
                    >
                      <p className="text-white">{image.alt}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Lightbox — shared component handles keyboard, touch, navigation. */}
        {lightbox && (
          <DeferredImageViewer
            images={filteredImages.map((img) => img.src)}
            alt={t.gallery.title}
            imageAlt={(index) => labelOf(filteredImages[index], index)}
            currentIndex={lightbox.index}
            isOpen
            returnFocusTo={lightbox.opener}
            onClose={() => setLightbox(null)}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
