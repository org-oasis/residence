import type { CSSProperties } from "react";
import { Phone } from "@/components/icons";
import { fill } from "@/components/home/format";
import { restaurantAnchor, type Restaurant } from "@/data/restaurants";
import GoogleRating from "./GoogleRating";
import { useRestaurantCopy } from "./useRestaurantCopy";

interface RestaurantRowProps {
  restaurant: Restaurant;
  /** Position in the list, for the stagger of the reveal. */
  index: number;
}

/** One address, set like a line of a menu: the name, what it is known for, a line about it, its rating on Google, its phone. */
export default function RestaurantRow({ restaurant, index }: RestaurantRowProps) {
  const r = useRestaurantCopy();
  const { id, name, cuisines, phone, google } = restaurant;

  return (
    <li id={restaurantAnchor(id)} className="eatery" style={{ "--i": index } as CSSProperties}>
      <h3 className="eatery__name">
        <bdi>{name}</bdi>
      </h3>
      <ul className="eatery__kinds">
        {cuisines.map((cuisine) => (
          <li key={cuisine}>{r.cuisines[cuisine]}</li>
        ))}
      </ul>
      <p className="eatery__detail">{r.details[id]}</p>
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
