import { Link } from "react-router";
import { ArrowRight, MapPin } from "@/components/icons";
import { ResponsiveImage } from "@/components/ResponsiveImage";
import PlacePhoto from "@/components/kit/PlacePhoto";
import { formatKm } from "@/components/beaches/km";
import { useLanguage } from "@/contexts/LanguageContext";
import { areaAnchor, restaurantsIn, type Area } from "@/data/restaurants";
import { useLocalizedHref } from "@/lib/i18n";
import RestaurantRow from "./RestaurantRow";
import { useRestaurantCopy } from "./useRestaurantCopy";

const PHOTO_SIZES = "(max-width: 56rem) 100vw, 55vw";
/** Up to this distance the residence sends its guests on foot. */
const WALK_KM = 1;

interface AreaSectionProps {
  area: Area;
  /** Every other area stands on a tinted band. */
  tint: boolean;
}

/** One area: where it is, a photograph of the place when there is one, and its restaurants. */
export default function AreaSection({ area, tint }: AreaSectionProps) {
  const { t, language } = useLanguage();
  const loc = useLocalizedHref();
  const r = useRestaurantCopy();
  const copy = r.areas[area.id];
  const titleId = `${area.id}-title`;

  const heading = (
    <>
      <h2 id={titleId} className="h-section">
        {copy.title}
      </h2>
      <p className="lead">{copy.text}</p>
      {area.isComplex && (
        <p className="chips area__inside">
          <span className="chip">
            <MapPin aria-hidden="true" />
            {r.inside}
          </span>
        </p>
      )}
      {area.guide && (
        <Link viewTransition to={loc(`/blog/${area.guide}`)} className="text-link draw-underline area__guide">
          {copy.link}
          <ArrowRight aria-hidden="true" />
        </Link>
      )}
    </>
  );

  return (
    <section id={areaAnchor(area.id)} className={tint ? "kit-section band-tint area" : "kit-section area"} aria-labelledby={titleId}>
      <div className="container">
        {area.photo ? (
          <div className="split">
            <div className="rv">{heading}</div>
            <figure className="split__media rv-photo">
              {"own" in area.photo ? (
                <ResponsiveImage src={area.photo.own} alt={copy.alt} sizes={PHOTO_SIZES} loading="lazy" />
              ) : (
                <PlacePhoto id={area.photo.free} sizes={PHOTO_SIZES} />
              )}
              {area.km !== undefined && (
                <p className="split__stat glass">
                  <strong>{formatKm(language, area.km, t.beaches)}</strong>
                  <span>{area.km <= WALK_KM ? r.distance.foot : r.distance.road}</span>
                </p>
              )}
            </figure>
          </div>
        ) : (
          <div className="section-head rv">{heading}</div>
        )}
        <ul className="eateries rv-stagger">
          {restaurantsIn(area.id).map((restaurant, i) => (
            <RestaurantRow key={restaurant.id} restaurant={restaurant} index={i % 3} />
          ))}
        </ul>
      </div>
    </section>
  );
}
