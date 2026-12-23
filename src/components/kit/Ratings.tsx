import type { ReactElement } from "react";
import { Airbnb, Google, Star, type IconProps } from "@/components/icons";
import { fill, formatNumber } from "@/components/home/format";
import { useLanguage } from "@/contexts/LanguageContext";
import { googleReviews } from "@/data/appData";
import { useGoogleRating } from "@/lib/google-place";
import { cn } from "@/lib/utils";
import type { ApartmentProps } from "@/components/ApartmentCard";

const STARS = [0, 1, 2, 3, 4] as const;

function RatingLink({ site, icon: Icon, href, value, label, compact }: {
  site: "google" | "airbnb";
  icon: (props: IconProps) => ReactElement;
  href: string;
  value: string;
  label: string;
  compact: boolean;
}) {
  return (
    <a className={`rating rating--${site}`} href={href} target="_blank" rel="noopener noreferrer" aria-label={compact ? label : undefined}>
      <span className="rating__site"><Icon aria-hidden="true" /></span>
      <span className="rating__stars" aria-hidden="true">
        {STARS.map((i) => <Star key={i} />)}
      </span>
      <span className="rating__text">{compact ? value : label}</span>
    </a>
  );
}

/**
 * What guests gave the residence on Google and this apartment on Airbnb, each
 * a link to the page it comes from. `compact` keeps the figures and lets the
 * icons name the sites, for a card.
 */
export default function Ratings({ apartment, compact = false }: {
  apartment: Pick<ApartmentProps, "airbnbLink" | "airbnbRating">;
  compact?: boolean;
}) {
  const { t, language } = useLanguage();
  const googleRating = useGoogleRating(googleReviews.rating);
  const d = t.kit.detail;
  const figure = (rating: number) => formatNumber(language, rating, { minimumFractionDigits: 1 });
  const google = figure(googleRating);
  const { airbnbLink, airbnbRating } = apartment;

  return (
    <div className={cn("ratings", compact && "ratings--compact")}>
      <RatingLink site="google" icon={Google} href={googleReviews.url} value={google} label={fill(d.rating, { rating: google })} compact={compact} />
      {airbnbLink && airbnbRating !== undefined && (
        <RatingLink
          site="airbnb"
          icon={Airbnb}
          href={airbnbLink}
          value={figure(airbnbRating)}
          label={fill(d.airbnbRating, { rating: figure(airbnbRating) })}
          compact={compact}
        />
      )}
    </div>
  );
}
