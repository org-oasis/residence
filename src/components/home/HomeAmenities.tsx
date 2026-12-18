import type { ComponentType } from "react";
import { type IconProps, CookingPot, LifeBuoy, Snowflake, Utensils, Waves, Wifi } from "@/components/icons";
import { useLanguage } from "@/contexts/LanguageContext";

type FeatureKey = "beachfront" | "pools" | "restaurant" | "wifi" | "kitchen" | "ac";

const FEATURES: ReadonlyArray<{ key: FeatureKey; Icon: ComponentType<IconProps> }> = [
  { key: "beachfront", Icon: Waves },
  { key: "pools", Icon: LifeBuoy },
  { key: "restaurant", Icon: Utensils },
  { key: "wifi", Icon: Wifi },
  { key: "kitchen", Icon: CookingPot },
  { key: "ac", Icon: Snowflake },
];

/** What every stay includes, as a plain ruled list: no cards, no motion. */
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
          {FEATURES.map(({ key, Icon }) => (
            <li key={key} className="amen__item">
              <Icon className="amen__icon" aria-hidden="true" />
              <h3 className="amen__title">{features[key].title}</h3>
              <p className="amen__text">{features[key].description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
