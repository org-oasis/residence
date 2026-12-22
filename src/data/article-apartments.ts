import type { ApartmentProps } from "@/components/ApartmentCard";
import { allApartments } from "./appData";

type Pair = readonly [string, string];

/** Topics that call for a kind of apartment, read from the article's address. First match wins. */
const BY_TOPIC: readonly (readonly [RegExp, Pair])[] = [
  [/jacuzzi|bien-etre|couple/, ["3", "1"]],
  [/solo|etudiant|femme-seule|teletravail/, ["1", "2"]],
  [/groupe|amis|f3/, ["7", "6"]],
  [/bebe|garde-enfants/, ["2", "6"]],
  [/famille|enfant/, ["6", "7"]],
];

/** Every other article takes one of these, so each apartment gets its share of links. */
const ROTATION: readonly Pair[] = [
  ["4", "7"],
  ["5", "3"],
  ["2", "6"],
  ["4", "1"],
  ["5", "7"],
  ["6", "3"],
];

const byId = new Map(allApartments.map((apartment) => [apartment.id, apartment]));

/** A number from the address: the same article always shows the same apartments. */
function slugNumber(slug: string): number {
  return [...slug].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 9973, 7);
}

/** The two apartments shown at the end of an article. */
export function apartmentsForArticle(slug: string): ApartmentProps[] {
  const topic = BY_TOPIC.find(([pattern]) => pattern.test(slug));
  const pair = topic ? topic[1] : ROTATION[slugNumber(slug) % ROTATION.length];
  return pair.flatMap((id) => byId.get(id) ?? []);
}
