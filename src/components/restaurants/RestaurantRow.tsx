import type { CSSProperties } from "react";
import { Phone } from "@/components/icons";
import { fill } from "@/components/home/format";
import { restaurantAnchor, type Restaurant, type RestaurantId } from "@/data/restaurants";
import GoogleRating from "./GoogleRating";
import { useRestaurantCopy } from "./useRestaurantCopy";

interface RestaurantRowProps {
  restaurant: Restaurant;
  /** Position in the list, for the stagger of the reveal. */
  index: number;
}

/** One address, set like a line of a menu: the name, what it cooks, where it is, what its operator says, its rating on Google, its phone. */
export default function RestaurantRow({ restaurant, index }: RestaurantRowProps) {
  const r = useRestaurantCopy();
  const { id, name, cuisines, address, phone, google } = restaurant;
  const details: Partial<Record<RestaurantId, string>> = r.details;
  const detail = details[id];

  return (
    <li id={restaurantAnchor(id)} className="eatery" style={{ "--i": index } as CSSProperties}>
      <h3 className="eatery__name">
        <bdi>{name}</bdi>
      </h3>
      {cuisines.length > 0 && (
        <ul className="eatery__kinds">
          {cuisines.map((cuisine) => (
            <li key={cuisine}>{r.cuisines[cuisine]}</li>
          ))}
        </ul>
      )}
      {address && (
        <p className="eatery__detail">
          <bdi>{address}</bdi>
        </p>
      )}
      {detail && <p className="eatery__detail">{detail}</p>}
      {google && <GoogleRating listing={google} name={name} />}
      {phone && (
        <a href={`tel:${phone.replace(/\s/g, "")}`} className="eatery__phone" aria-label={`${fill(r.phone, { name })} ${phone}`}>
          <Phone aria-hidden="true" />
          <bdi dir="ltr">{phone}</bdi>
        </a>
      )}
    </li>
  );
}
