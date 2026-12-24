import { licenceUrl, PLACE_PHOTOS, type PlacePhotoId } from "@/data/place-photos";
import { usePlacePhotoCopy } from "./placePhotoCopy";

const PHOTO_IDS = Object.keys(PLACE_PHOTOS) as PlacePhotoId[];

/**
 * Who took each free photograph on the site, and under which licence: one list
 * for all, in the legal notice. The licences ask for this, with a link to the
 * original and a note of the crop.
 */
export default function PhotoCredits() {
  const { credits, photos } = usePlacePhotoCopy();
  return (
    <section className="credits mb-8" aria-labelledby="photo-credits">
      <h2 id="photo-credits" className="text-xl font-semibold mb-3">
        {credits.title}
      </h2>
      <p>{credits.lead}</p>
      <ul>
        {PHOTO_IDS.map((id) => {
          const { author, licence, source } = PLACE_PHOTOS[id];
          return (
            <li key={id}>
              {photos[id].place}
              {credits.comma}
              {credits.by}{" "}
              <a href={source} target="_blank" rel="noopener noreferrer">
                <bdi>{author}</bdi>
              </a>
              {credits.comma}
              {credits.licence}{" "}
              <a href={licenceUrl(licence)} target="_blank" rel="license noopener noreferrer">
                <bdi>{licence}</bdi>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
