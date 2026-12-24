import type { CSSProperties } from "react";
import { Google, Star } from "@/components/icons";
import { formatNumber } from "@/components/home/format";
import { useLanguage } from "@/contexts/LanguageContext";
import { googleMapsLink, type GoogleListing } from "@/data/restaurants";
import { useRestaurantCopy } from "./useRestaurantCopy";

const BEST = 5;
const STARS = Array.from({ length: BEST }, (_, i) => i);

const Row = ({ className }: { className: string }) => (
  <span className={className}>
    {STARS.map((i) => (
      <Star key={i} />
    ))}
  </span>
);

interface GoogleRatingProps {
  listing: GoogleListing;
  /** The name of what is rated. */
  name: string;
  /** Prints the name too, where the text around does not say what the rating is about. */
  showName?: boolean;
}

/** What a place is rated on Google, its stars filled to the decimal once somebody has reviewed it, as a link to its listing on Google Maps. */
export default function GoogleRating({ listing, name, showName = false }: GoogleRatingProps) {
  const { language } = useLanguage();
  const { google } = useRestaurantCopy();
  return (
    <a className="grating" href={googleMapsLink(listing)} target="_blank" rel="noopener noreferrer">
      <Google aria-hidden="true" className="grating__site" />
      {showName && <bdi>{name}</bdi>}
      {listing.rating === undefined ? (
        <span className="grating__none">{google.unrated}</span>
      ) : (
        <>
          <span className="grating__stars" style={{ "--score": listing.rating / BEST } as CSSProperties} aria-hidden="true">
            <Row className="grating__row" />
            <Row className="grating__row grating__row--full" />
          </span>
          <span>
            <bdi>{formatNumber(language, listing.rating, { minimumFractionDigits: 1 })}</bdi>
            <span className="sr-only"> {google.outOf}</span>
          </span>
        </>
      )}
      <span className="grating__link">
        {google.link}
        {!showName && <span className="sr-only"> ({name})</span>}
      </span>
    </a>
  );
}
