import type { PlacePhotoId } from "../data/place-photos";

/** The words of the photographs in `src/data/place-photos.ts`, and of their credits. */
export const placePhotosFr = {
  credits: {
    title: "Crédits photo",
    lead: "Photos sous licence libre, publiées sur Wikimedia Commons et recadrées pour ce site.",
    by: "photo de",
    licence: "licence",
    comma: ", ",
  },
  photos: {
    "cap-de-fer": { place: "Plage du cap de Fer", alt: "Plage du cap de Fer vue d’en haut, eau turquoise, colline et phare blanc au sommet" },
    "oued-saboune": { place: "Oued Saboune", alt: "Bassin naturel entre les rochers à Oued Saboune, près de Filfila" },
    sophia: { place: "Plage Sophia", alt: "Épave d’un cargo rouillé, coupée en deux dans l’eau devant la plage Sophia" },
    "oued-bibi": { place: "Plage d’Oued Bibi", alt: "Plage de sable d’Oued Bibi, rochers dans l’eau et collines boisées" },
    "roman-theatre": { place: "Théâtre romain de Rusicade", alt: "Ruines et colonnes du théâtre romain de Skikda sur une photo ancienne du XIXe siècle" },
    "regional-theatre": { place: "Théâtre régional de Skikda", alt: "Façade arrondie du théâtre régional de Skikda, colonnes et balcons sculptés" },
    "stora-harbour": { place: "Port de Stora", alt: "Barques et bateaux de pêche dans le port de Stora, maisons et colline derrière" },
    "stora-beach": { place: "Plage de Stora", alt: "Crique de Stora, eau turquoise entre les rochers et le sable, collines vertes derrière" },
    "skikda-port": { place: "Port de Skikda", alt: "Port et ville de Skikda vus des hauteurs, une personne de dos avec un chapeau de paille" },
    "filfila-sunset": { place: "Coucher de soleil à Filfila", alt: "Coucher de soleil sur la mer à Filfila, ciel orange et vagues sur la plage" },
    "la-carriere": { place: "Plage La Carrière", alt: "Plage La Carrière au pied d’une falaise boisée, baigneurs et parasols" },
    srigina: { place: "Île Srigina", alt: "Silhouette de l’île Srigina et de son phare, au large de Skikda" },
    guerbes: { place: "Forêt de Guerbès", alt: "Forêt de Guerbès au-dessus du golfe, à l’est de Filfila" },
    "cap-de-fer-lighthouse": { place: "Phare du cap de Fer", alt: "Phare du cap de Fer au sommet d’un promontoire, face à la Méditerranée" },
    collo: { place: "Port de Collo", alt: "Port de pêche de Collo, barques à quai et maisons sur la colline" },
  } satisfies Record<PlacePhotoId, { place: string; alt: string }>,
};
