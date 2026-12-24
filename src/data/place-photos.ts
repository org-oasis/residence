/**
 * Photographs of places around Skikda that the residence did not take. Each
 * one comes from Wikimedia Commons under a free licence, was checked against
 * its place, and was cropped to 16:9: 1000 pixels wide for a card, 2000 for a
 * photo shown larger. The licences ask for the author, the licence and a note
 * of the crop: `PhotoCredits` prints them all in the legal notice, which every
 * page links to in its footer. The words describing each photo live in the
 * locale files, under `photos`.
 */

const LICENCE_URLS = {
  "CC0 1.0": "https://creativecommons.org/publicdomain/zero/1.0/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
} as const;

export type PhotoLicence = keyof typeof LICENCE_URLS;

export const licenceUrl = (licence: PhotoLicence): string => LICENCE_URLS[licence];

export type PlacePhotoId =
  | "cap-de-fer"
  | "oued-saboune"
  | "sophia"
  | "oued-bibi"
  | "roman-theatre"
  | "regional-theatre"
  | "stora-harbour"
  | "stora-beach"
  | "skikda-port"
  | "filfila-sunset"
  | "la-carriere"
  | "srigina"
  | "guerbes"
  | "cap-de-fer-lighthouse"
  | "collo";

export interface PlacePhoto {
  src: string;
  /** The name the photographer signs with on Wikimedia Commons. */
  author: string;
  licence: PhotoLicence;
  /** The photo's own page, where the original and its licence can be read. */
  source: string;
}

const commons = (file: string): string => `https://commons.wikimedia.org/wiki/File:${file}`;

export const PLACE_PHOTOS: Readonly<Record<PlacePhotoId, PlacePhoto>> = {
  "cap-de-fer": {
    src: "/assets/ATTRACTIONS/plage-cap-de-fer-skikda.avif",
    author: "Mohamed Ouadah",
    licence: "CC BY-SA 4.0",
    source: commons("Iron_head.jpg"),
  },
  "oued-saboune": {
    src: "/assets/ATTRACTIONS/oued-saboune-filfila.avif",
    author: "Samo samir",
    licence: "CC BY-SA 4.0",
    source: commons("Skikda_oued_saboune.jpg"),
  },
  sophia: {
    src: "/assets/ATTRACTIONS/epave-plage-sophia-skikda.avif",
    author: "Massi9393",
    licence: "CC BY-SA 4.0",
    source: commons("Skikda4-060440.jpg"),
  },
  "oued-bibi": {
    src: "/assets/ATTRACTIONS/plage-oued-bibi-skikda.avif",
    author: "Farouk bio 05",
    licence: "CC BY-SA 4.0",
    source: commons("Oued_Bibi_-Skikda-.jpg"),
  },
  "roman-theatre": {
    src: "/assets/ATTRACTIONS/theatre-romain-rusicade-skikda.avif",
    author: "Rijksmuseum",
    licence: "CC0 1.0",
    source: commons(
      "Romeins_amfitheater_in_Skikda_Philippeville._Ancien_th%C3%A9atre_romain._Alg%C3%A9rie_(titel_op_object),_RP-F-F12855.jpg",
    ),
  },
  "regional-theatre": {
    src: "/assets/ATTRACTIONS/theatre-regional-skikda.avif",
    author: "Muhammed amine benloulou",
    licence: "CC BY-SA 4.0",
    source: commons("Th%C3%A9%C3%A2tre_R%C3%A9gional_de_Skikda.jpg"),
  },
  "stora-harbour": {
    src: "/assets/ATTRACTIONS/port-stora-skikda.avif",
    author: "Alla Bouzaouit",
    licence: "CC BY-SA 4.0",
    source: commons("Port_de_p%C3%AAche,_Skikda.jpg"),
  },
  "stora-beach": {
    src: "/assets/ATTRACTIONS/plage-stora-skikda.avif",
    author: "Abdousid",
    licence: "CC BY-SA 4.0",
    source: commons("Skikda_Stora_beach.jpg"),
  },
  "skikda-port": {
    src: "/assets/ATTRACTIONS/port-skikda.avif",
    author: "Ayabouguerra",
    licence: "CC BY-SA 4.0",
    source: commons("Summer_day_in_skikda.jpg"),
  },
  "filfila-sunset": {
    src: "/assets/ATTRACTIONS/coucher-soleil-filfila-skikda.avif",
    author: "Samir milev",
    licence: "CC BY-SA 4.0",
    source: commons("%D8%BA%D8%B1%D9%88%D8%A8_%D8%A7%D9%84%D8%B4%D9%85%D8%B3_%D8%B1%D9%88%D8%B3%D9%8A%D9%83%D8%A7%D8%AF.jpg"),
  },
  "la-carriere": {
    src: "/assets/ATTRACTIONS/plage-la-carriere-skikda.avif",
    author: "Mudecary",
    licence: "CC BY-SA 4.0",
    source: commons("Plage_la_carri%C3%A8re_(Skikda).jpg"),
  },
  srigina: {
    src: "/assets/ATTRACTIONS/ile-srigina-skikda.avif",
    author: "Freemaan-dz",
    licence: "CC BY-SA 4.0",
    source: commons("%C3%8Ele_Srigina_en_face_de_la_c%C3%B4te_de_Skikda-Belle_Vue%221%22.JPG"),
  },
  guerbes: {
    src: "/assets/ATTRACTIONS/foret-guerbes-skikda.avif",
    author: "Zinou2go",
    licence: "CC BY-SA 4.0",
    source: commons("La_plage_de_Guerbaz_%C3%A0_Skikda.jpg"),
  },
  "cap-de-fer-lighthouse": {
    src: "/assets/ATTRACTIONS/phare-cap-de-fer-skikda.avif",
    author: "Yelles",
    licence: "CC BY-SA 4.0",
    source: commons("Phare_de_Ras_el_Hadid.JPG"),
  },
  collo: {
    src: "/assets/ATTRACTIONS/port-collo-skikda.avif",
    author: "Yelles",
    licence: "CC BY-SA 3.0",
    source: commons("Collo,_2012_(Algeria).jpg"),
  },
};
