/**
 * Planning metadata for future catalog imports.
 * Do not import these museums yet.
 */

export type PriorityMuseum = {
  name: string;
  nameEn: string | null;
};

export type PriorityMuseumGroup = {
  region: "korea" | "overseas";
  museums: PriorityMuseum[];
};

export const KOREAN_PRIORITY_MUSEUMS: PriorityMuseumGroup[] = [
  {
    region: "korea",
    museums: [
      { name: "국립현대미술관", nameEn: "National Museum of Modern and Contemporary Art, Korea" },
      { name: "국립중앙박물관 / e뮤지엄", nameEn: "National Museum of Korea / e-Museum" },
      { name: "서울시립미술관", nameEn: "Seoul Museum of Art" },
      { name: "리움미술관", nameEn: "Leeum Museum of Art" },
    ],
  },
  {
    region: "overseas",
    museums: [
      { name: "Musée du Louvre", nameEn: "Louvre Museum" },
      { name: "Musée d'Orsay", nameEn: "Musée d'Orsay" },
      { name: "National Gallery London", nameEn: "The National Gallery, London" },
      { name: "Museo del Prado", nameEn: "Museo Nacional del Prado" },
      { name: "Uffizi Galleries", nameEn: "Uffizi Galleries" },
      { name: "Vatican Museums", nameEn: "Vatican Museums" },
      { name: "Museum of Modern Art", nameEn: "The Museum of Modern Art" },
    ],
  },
];
