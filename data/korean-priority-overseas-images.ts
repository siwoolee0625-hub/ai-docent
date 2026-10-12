/**
 * Verified reusable images for korean-priority overseas seed rows.
 * Sources: Wikimedia Commons file pages with Public Domain / CC0 metadata.
 * Do not invent URLs. Re-verify via Commons API before changing files.
 */

export type OverseasReusableImage = {
  external_source: string;
  external_id: string;
  title: string;
  commonsFile: string;
  imageUrl: string;
  imageLicense: string;
  commonsFilePage: string;
  status: "image_found_reusable";
};

export type OverseasMissingImage = {
  external_source: string;
  external_id: string;
  title: string;
  status: "image_unavailable";
  reason: string;
};

export type OverseasImageRecord = OverseasReusableImage | OverseasMissingImage;

function commonsUploadUrl(pathWithinCommons: string): string {
  return `https://upload.wikimedia.org/wikipedia/commons/${pathWithinCommons}`;
}

function commonsThumbUrl(pathWithinCommons: string, widthPx: number): string {
  const fileName = pathWithinCommons.split("/").pop() ?? pathWithinCommons;
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${pathWithinCommons}/${widthPx}px-${fileName}`;
}

function commonsFilePage(fileName: string): string {
  return `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(fileName.replace(/ /g, "_"))}`;
}

/**
 * Paths are the Commons hash directories + filename used by upload.wikimedia.org.
 * Thumb width 1600 keeps Explore cards fast while remaining high enough quality.
 */
export const KOREAN_PRIORITY_OVERSEAS_IMAGES: OverseasImageRecord[] = [
  {
    external_source: "louvre",
    external_id: "cl010062370",
    title: "Mona Lisa",
    commonsFile: "Mona Lisa, by Leonardo da Vinci, from C2RMF retouched.jpg",
    imageUrl: commonsThumbUrl(
      "e/ec/Mona_Lisa,_by_Leonardo_da_Vinci,_from_C2RMF_retouched.jpg",
      1600,
    ),
    imageLicense: "Public Domain (Wikimedia Commons PD-Art)",
    commonsFilePage: commonsFilePage(
      "Mona Lisa, by Leonardo da Vinci, from C2RMF retouched.jpg",
    ),
    status: "image_found_reusable",
  },
  {
    external_source: "louvre",
    external_id: "cl010277627",
    title: "Venus de Milo",
    commonsFile: "Venus de Milo Louvre Ma399 n2.jpg",
    imageUrl: commonsUploadUrl("e/e0/Venus_de_Milo_Louvre_Ma399_n2.jpg"),
    imageLicense: "Public Domain (Wikimedia Commons; photo released by Marie-Lan Nguyen)",
    commonsFilePage: commonsFilePage("Venus de Milo Louvre Ma399 n2.jpg"),
    status: "image_found_reusable",
  },
  {
    external_source: "louvre",
    external_id: "cl010252531",
    title: "Winged Victory of Samothrace",
    commonsFile: "Nike of Samothrake Louvre Ma2369.jpg",
    imageUrl: commonsThumbUrl("9/92/Nike_of_Samothrake_Louvre_Ma2369.jpg", 1600),
    imageLicense: "Public Domain (Wikimedia Commons; photo released by Marie-Lan Nguyen)",
    commonsFilePage: commonsFilePage("Nike of Samothrake Louvre Ma2369.jpg"),
    status: "image_found_reusable",
  },
  {
    external_source: "louvre",
    external_id: "cl010065872",
    title: "Liberty Leading the People",
    commonsFile: "Eugène Delacroix - Le 28 Juillet. La Liberté guidant le peuple.jpg",
    imageUrl: commonsThumbUrl(
      "5/5d/Eugène_Delacroix_-_Le_28_Juillet._La_Liberté_guidant_le_peuple.jpg",
      1600,
    ),
    imageLicense: "Public Domain (Wikimedia Commons PD-Art)",
    commonsFilePage: commonsFilePage(
      "Eugène Delacroix - Le 28 Juillet. La Liberté guidant le peuple.jpg",
    ),
    status: "image_found_reusable",
  },
  {
    external_source: "louvre",
    external_id: "cl010059199",
    title: "The Raft of the Medusa",
    commonsFile:
      "JEAN LOUIS THÉODORE GÉRICAULT - La Balsa de la Medusa (Museo del Louvre, 1818-19).jpg",
    imageUrl: commonsThumbUrl(
      "1/15/JEAN_LOUIS_THÉODORE_GÉRICAULT_-_La_Balsa_de_la_Medusa_(Museo_del_Louvre,_1818-19).jpg",
      1600,
    ),
    imageLicense: "Public Domain (Wikimedia Commons PD-Art)",
    commonsFilePage: commonsFilePage(
      "JEAN LOUIS THÉODORE GÉRICAULT - La Balsa de la Medusa (Museo del Louvre, 1818-19).jpg",
    ),
    status: "image_found_reusable",
  },
  {
    external_source: "louvre",
    external_id: "cl010065720",
    title: "The Coronation of Napoleon",
    commonsFile: "Jacques-Louis David - The Coronation of Napoleon (1805-1807).jpg",
    imageUrl: commonsThumbUrl(
      "1/1e/Jacques-Louis_David_-_The_Coronation_of_Napoleon_(1805-1807).jpg",
      1600,
    ),
    imageLicense: "Public Domain (Wikimedia Commons PD-Art)",
    commonsFilePage: commonsFilePage(
      "Jacques-Louis David - The Coronation of Napoleon (1805-1807).jpg",
    ),
    status: "image_found_reusable",
  },
  {
    external_source: "moma",
    external_id: "79802",
    title: "The Starry Night",
    commonsFile: "Van Gogh - Starry Night - Google Art Project.jpg",
    imageUrl: commonsThumbUrl(
      "e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg",
      1600,
    ),
    imageLicense: "Public Domain (Wikimedia Commons PD-Art)",
    commonsFilePage: commonsFilePage("Van Gogh - Starry Night - Google Art Project.jpg"),
    status: "image_found_reusable",
  },
  {
    external_source: "moma",
    external_id: "79766",
    title: "Les Demoiselles d'Avignon",
    status: "image_unavailable",
    reason:
      "Artwork still under copyright (Picasso d. 1973); no verified free Commons reproduction",
  },
  {
    external_source: "moma",
    external_id: "79018",
    title: "The Persistence of Memory",
    status: "image_unavailable",
    reason:
      "Artwork still under copyright (Dalí d. 1989); no verified free Commons reproduction",
  },
  {
    external_source: "moma",
    external_id: "80172",
    title: "The Sleeping Gypsy",
    commonsFile: "La Bohémienne endormie.jpg",
    imageUrl: commonsThumbUrl("0/06/La_Bohémienne_endormie.jpg", 1600),
    imageLicense: "Public Domain (Wikimedia Commons PD-Art)",
    commonsFilePage: commonsFilePage("La Bohémienne endormie.jpg"),
    status: "image_found_reusable",
  },
  {
    external_source: "moma",
    external_id: "78682",
    title: "Broadway Boogie Woogie",
    commonsFile: "Piet Mondrian, 1942 - Broadway Boogie Woogie.jpg",
    imageUrl: commonsThumbUrl(
      "3/30/Piet_Mondrian,_1942_-_Broadway_Boogie_Woogie.jpg",
      1600,
    ),
    imageLicense: "Public Domain (Wikimedia Commons; PD-Art / PD-US no notice)",
    commonsFilePage: commonsFilePage("Piet Mondrian, 1942 - Broadway Boogie Woogie.jpg"),
    status: "image_found_reusable",
  },
  {
    external_source: "moma",
    external_id: "79809",
    title: "Campbell's Soup Cans",
    status: "image_unavailable",
    reason:
      "Artwork still under copyright (Warhol estate); no verified free Commons reproduction",
  },
  {
    external_source: "national_gallery",
    external_id: "NG186",
    title: "The Arnolfini Portrait",
    commonsFile: "Van Eyck - Arnolfini Portrait.jpg",
    imageUrl: commonsThumbUrl("3/33/Van_Eyck_-_Arnolfini_Portrait.jpg", 1600),
    imageLicense: "Public Domain (Wikimedia Commons PD-Art)",
    commonsFilePage: commonsFilePage("Van Eyck - Arnolfini Portrait.jpg"),
    status: "image_found_reusable",
  },
  {
    external_source: "national_gallery",
    external_id: "NG524",
    title: "The Fighting Temeraire",
    commonsFile: "Turner - The Fighting Temeraire.jpg",
    imageUrl: commonsThumbUrl("b/bc/Turner_-_The_Fighting_Temeraire.jpg", 1600),
    imageLicense: "Public Domain (Wikimedia Commons PD-Art)",
    commonsFilePage: commonsFilePage("Turner - The Fighting Temeraire.jpg"),
    status: "image_found_reusable",
  },
  {
    external_source: "national_gallery",
    external_id: "NG3863",
    title: "Sunflowers",
    commonsFile: "Vincent van Gogh - Sunflowers (1888, National Gallery London).jpg",
    imageUrl: commonsThumbUrl(
      "a/a0/Vincent_van_Gogh_-_Sunflowers_(1888,_National_Gallery_London).jpg",
      1600,
    ),
    imageLicense: "Public Domain (Wikimedia Commons PD-Art; National Gallery NG3863)",
    commonsFilePage: commonsFilePage(
      "Vincent van Gogh - Sunflowers (1888, National Gallery London).jpg",
    ),
    status: "image_found_reusable",
  },
  {
    external_source: "national_gallery",
    external_id: "NG1314",
    title: "The Ambassadors",
    commonsFile: "Hans Holbein the Younger - The Ambassadors - Google Art Project.jpg",
    imageUrl: commonsThumbUrl(
      "8/88/Hans_Holbein_the_Younger_-_The_Ambassadors_-_Google_Art_Project.jpg",
      1600,
    ),
    imageLicense: "Public Domain (Wikimedia Commons PD-Art)",
    commonsFilePage: commonsFilePage(
      "Hans Holbein the Younger - The Ambassadors - Google Art Project.jpg",
    ),
    status: "image_found_reusable",
  },
  {
    external_source: "national_gallery",
    external_id: "NG915",
    title: "Venus and Mars",
    commonsFile: "Venus and Mars National Gallery.jpg",
    imageUrl: commonsThumbUrl("1/1d/Venus_and_Mars_National_Gallery.jpg", 1600),
    imageLicense: "Public Domain (Wikimedia Commons PD-Art)",
    commonsFilePage: commonsFilePage("Venus and Mars National Gallery.jpg"),
    status: "image_found_reusable",
  },
  {
    external_source: "national_gallery",
    external_id: "NG3908",
    title: "Bathers at Asnières",
    commonsFile: "Baigneurs a Asnieres.jpg",
    imageUrl: commonsThumbUrl("e/eb/Baigneurs_a_Asnieres.jpg", 1600),
    imageLicense: "Public Domain (Wikimedia Commons PD-Art)",
    commonsFilePage: commonsFilePage("Baigneurs a Asnieres.jpg"),
    status: "image_found_reusable",
  },
];

export const OVERSEAS_IMAGE_BY_KEY = new Map<string, OverseasImageRecord>(
  KOREAN_PRIORITY_OVERSEAS_IMAGES.map((item) => [
    `${item.external_source}:${item.external_id}`,
    item,
  ]),
);

export const OVERSEAS_IMAGE_COVERAGE = {
  total: KOREAN_PRIORITY_OVERSEAS_IMAGES.length,
  withImage: KOREAN_PRIORITY_OVERSEAS_IMAGES.filter(
    (item) => item.status === "image_found_reusable",
  ).length,
  metadataOnly: KOREAN_PRIORITY_OVERSEAS_IMAGES.filter(
    (item) => item.status === "image_unavailable",
  ).length,
} as const;
