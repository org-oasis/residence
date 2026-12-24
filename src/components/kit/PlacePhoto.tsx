import { ResponsiveImage } from "@/components/ResponsiveImage";
import { PLACE_PHOTOS, type PlacePhotoId } from "@/data/place-photos";
import { usePlacePhotoCopy } from "./placePhotoCopy";

interface PlacePhotoProps {
  id: PlacePhotoId;
  sizes: string;
}

/** A free photograph of a place, with its own words. Its author is named in the legal notice (`PhotoCredits`). */
export default function PlacePhoto({ id, sizes }: PlacePhotoProps) {
  const { photos } = usePlacePhotoCopy();
  return <ResponsiveImage src={PLACE_PHOTOS[id].src} alt={photos[id].alt} sizes={sizes} loading="lazy" />;
}
