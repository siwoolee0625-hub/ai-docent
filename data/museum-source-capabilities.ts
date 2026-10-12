/**
 * Research notes for overseas museum acquisition.
 * Not a database seed. Do not scrape HTML when a documented structured source exists.
 */

export type ImageReusePolicy =
  | "official_open_access_url_ok"
  | "external_url_only_do_not_mirror"
  | "metadata_only_do_not_use_images"
  | "unclear_do_not_use_images";

export type MuseumSourceCapability = {
  museum: string;
  structuredSourceAvailable: boolean;
  structuredSource: string;
  metadataReuse: string;
  imageReuse: string;
  imageReusePolicy: ImageReusePolicy;
  stableIdentifiers: string;
  officialRecordUrlFormat: string;
  initialImportEligible: boolean;
  notes: string;
};

export const MUSEUM_SOURCE_CAPABILITIES: MuseumSourceCapability[] = [
  {
    museum: "Musée du Louvre",
    structuredSourceAvailable: true,
    structuredSource:
      "Official Collections JSON: append .json to each ARK record URL, e.g. https://collections.louvre.fr/ark:/53355/cl010062370.json",
    metadataReuse:
      "Textual collection entries are reusable under the Etalab Open Licence (attribution: Musée du Louvre + update date / permalink).",
    imageReuse:
      "Photographs are not open access. Non-copyright works: free reuse only for narrowly listed private, museographic, scientific, and educational uses; other uses require RMN-GP. Do not mirror.",
    imageReusePolicy: "metadata_only_do_not_use_images",
    stableIdentifiers: "ARK ark:/53355/{arkId} (example cl010062370); inventory numbers such as INV 779",
    officialRecordUrlFormat: "https://collections.louvre.fr/ark:/53355/{arkId}",
    initialImportEligible: true,
    notes:
      "French-language metadata only. Matching by ARK is reliable. Image urlImage exists on JSON records but must not be stored or mirrored under Louvre terms for a general catalog product.",
  },
  {
    museum: "Musée d'Orsay",
    structuredSourceAvailable: false,
    structuredSource:
      "No museum-native public API. Online catalogue is HTML search. French Ministry of Culture Joconde/POP (Licence Ouverte) contains many Orsay notices but is a national union catalogue, not Orsay's own object API.",
    metadataReuse:
      "Joconde/POP data is Licence Ouverte 2.0 when taken from data.gouv.fr/POP. Orsay website terms are separate and were not used.",
    imageReuse:
      "Orsay/RMN photographs are generally rights-managed. Do not scrape or mirror images.",
    imageReusePolicy: "unclear_do_not_use_images",
    stableIdentifiers: "Inventory numbers (often RF …) on Orsay notices; Joconde REF if a POP record is confirmed",
    officialRecordUrlFormat: "https://www.musee-orsay.fr/…/oeuvres/… (HTML; slug not a documented machine API)",
    initialImportEligible: false,
    notes:
      "Deferred until Orsay publishes a documented object API or a confirmed one-to-one POP/Joconde mapping is validated without HTML scraping.",
  },
  {
    museum: "National Gallery London",
    structuredSourceAvailable: true,
    structuredSource:
      "Official Elasticsearch API: GET/POST https://data.ng.ac.uk/es/public/_search (Elasticsearch 7.17 / CIIM JSON).",
    metadataReuse:
      "Structured collection data: CC0. Narrative descriptions/notes: CC BY 4.0.",
    imageReuse:
      "Collection images: CC BY-NC-ND 4.0. May be linked only if a product can satisfy NC/ND; this pipeline does not store or mirror them.",
    imageReusePolicy: "metadata_only_do_not_use_images",
    stableIdentifiers: "Accession number NGxxxx (identifier.value); internal PID such as 0GE6-0001-0000-0000 (@admin.uid / _id)",
    officialRecordUrlFormat: "https://www.nationalgallery.org.uk/paintings/{slug} ; search/filter via accession NG number",
    initialImportEligible: true,
    notes: "Reliable title + accession matching. IIIF image service is in transition; images are not treated as open access.",
  },
  {
    museum: "Museo del Prado",
    structuredSourceAvailable: false,
    structuredSource:
      "Public website collection pages and an internal knowledge graph/ontology. No documented public REST/SPARQL endpoint for third-party catalog harvest. Third-party scraped datasets are not official.",
    metadataReuse: "No documented open-data licence equivalent to CC0/Etalab for bulk reuse of website copy.",
    imageReuse:
      "Photographic Archive / image bank; reproduction typically requires authorisation. Credit © Photographic Archive Museo Nacional del Prado. Do not mirror.",
    imageReusePolicy: "unclear_do_not_use_images",
    stableIdentifiers: "Inventory number (e.g. P001174); collection page UUID in /the-collection/art-work/{slug}/{uuid}",
    officialRecordUrlFormat:
      "https://www.museodelprado.es/en/the-collection/art-work/{slug}/{uuid}",
    initialImportEligible: false,
    notes: "Do not scrape HTML. Revisit if Prado publishes a documented open collection API.",
  },
  {
    museum: "Uffizi Galleries",
    structuredSourceAvailable: false,
    structuredSource:
      "Public artwork pages on uffizi.it. Former catalogo.uffizi.it databases were replaced by Digital Archives, which have been under maintenance. No documented public collection API or IIIF endpoint for objects.",
    metadataReuse: "Website content; no documented bulk open-data licence for machine reuse.",
    imageReuse: "Uffizi photographic rights are not an open-access programme. Do not scrape or mirror.",
    imageReusePolicy: "unclear_do_not_use_images",
    stableIdentifiers: "Inventario 1890 n. {n}; public slug such as /en/artworks/birth-of-venus",
    officialRecordUrlFormat: "https://www.uffizi.it/en/artworks/{slug}",
    initialImportEligible: false,
    notes: "Stable human URLs exist, but harvesting them would be HTML scraping.",
  },
  {
    museum: "Vatican Museums",
    structuredSourceAvailable: false,
    structuredSource:
      "No documented public collection API. Famous works include frescoes (Sistine Chapel, Raphael Rooms) that are site-specific, not portable object records.",
    metadataReuse: "No documented open structured dump for artwork records.",
    imageReuse:
      "Images are generally restricted; Vatican Museums control photography and reproduction. Do not mirror.",
    imageReusePolicy: "unclear_do_not_use_images",
    stableIdentifiers: "No public machine-stable object IDs suitable for this catalog",
    officialRecordUrlFormat: "https://www.museivaticani.va/ (site sections; not an object permalink scheme)",
    initialImportEligible: false,
    notes: "The School of Athens, Creation of Adam, and Last Judgment are frescoes, not typical movable collection objects.",
  },
  {
    museum: "Museum of Modern Art",
    structuredSourceAvailable: true,
    structuredSource:
      "Official CC0 research dataset on GitHub (MuseumofModernArt/collection): Artworks.csv / Artworks.json. Staff REST API at api.moma.org is not public.",
    metadataReuse: "Collection metadata dedicated to the public domain (CC0).",
    imageReuse:
      "The open dataset does not include reusable images. ThumbnailURL in CSV is not an open-access image licence. Do not store or mirror MoMA images.",
    imageReusePolicy: "metadata_only_do_not_use_images",
    stableIdentifiers: "ObjectID (e.g. 79802); accession ObjectNumber (e.g. 472.1941)",
    officialRecordUrlFormat: "https://www.moma.org/collection/works/{ObjectID}",
    initialImportEligible: true,
    notes:
      "Many must-have MoMA works remain in copyright as artworks (e.g. Warhol, Dalí, late Mondrian). Metadata may still be catalogued; images must stay null.",
  },
];
