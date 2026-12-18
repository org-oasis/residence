import type { ComponentType } from "react";
import { type IconProps, CookingPot, LifeBuoy, Snowflake, Utensils, Waves, Wifi } from "@/components/icons";
import { useLanguage } from "@/contexts/LanguageContext";
import IconBadge, { type BadgeDeco } from "@/components/kit/IconBadge";

type FeatureKey = "beachfront" | "pools" | "restaurant" | "wifi" | "kitchen" | "ac";

const FEATURES: ReadonlyArray<{ key: FeatureKey; Icon: ComponentType<IconProps>; deco: BadgeDeco }> = [
  { key: "beachfront", Icon: Waves, deco: "rings" },
  { key: "pools", Icon: LifeBuoy, deco: "dots" },
  { key: "restaurant", Icon: Utensils, deco: "rays" },
  { key: "wifi", Icon: Wifi, deco: "rings" },
  { key: "kitchen", Icon: CookingPot, deco: "dots" },
  { key: "ac", Icon: Snowflake, deco: "rays" },
];

/** What every stay includes, as a ruled list; each icon sits in a badge whose ornament breathes. */
export default function HomeAmenities() {
  const { t } = useLanguage();
  const features = t.home.amenities.features;

  return (
    <section className="home-section" aria-labelledby="amenities-title">
      <div className="container">
        <h2 id="amenities-title" className="h-section">
          {t.landing.amenities.title}
        </h2>
        <ul className="amen__grid">
          {FEATURES.map(({ key, Icon, deco }) => (
            <li key={key} className="amen__item">
              <IconBadge icon={<Icon />} deco={deco} />
              <h3 className="amen__title">{features[key].title}</h3>
              <p className="amen__text">{features[key].description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
