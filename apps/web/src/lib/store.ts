/**
 * Wydad Official Store: every detail shown on /boutique lives here. Names, addresses and phone
 * numbers are written exactly as the club gives them.
 */

export interface StorePhoto {
  /** In public/images/store, re-encoded from the club's photograph at its original size */
  src: string;
  width: number;
  height: number;
  /** CSS object-position that keeps the shop front and its signage in frame at every crop */
  position: string;
}

export interface StoreLocation {
  id: string;
  name: string;
  /** Neighbourhood, shown with the city above the store's name */
  district: string;
  city: string;
  /** Address lines, in order */
  address: string[];
  /** Same hours every day, 24 h clock */
  hours: { opens: string; closes: string };
  /** As displayed; the link dials it without spaces */
  phone: string;
  /** The store's Google Maps page */
  mapsUrl: string;
  lat: number;
  lng: number;
  /** Photograph of the shop front supplied by the club; until there is one, the card shows the map */
  photo?: StorePhoto;
}

export const STORE = {
  name: 'Wydad Official Store',
  /**
   * Store logo supplied by the club: crest and Kappa on red, made for a round frame (Instagram
   * avatar). Original 1080 × 1080 in public/store/wydad-store-logo.png; the page uses a 320 px copy.
   */
  logo: { src: '/store/wydad-store-logo-320.webp', width: 320, height: 320 },
  instagram: { handle: 'wydadofficialstore', url: 'https://www.instagram.com/wydadofficialstore/' },
  locations: [
    {
      id: 'benjelloun',
      name: 'Wydad Store Benjelloun',
      // The complex is in the Oasis district (lib/club-info.ts, Facilities)
      district: 'Oasis',
      city: 'Casablanca',
      address: ['Complexe Sportif Hadj Mohamed Benjelloun', 'Casablanca'],
      hours: { opens: '10:00', closes: '20:00' },
      phone: '+212 7 00 19 37 20',
      mapsUrl: 'https://maps.app.goo.gl/4v2hSiA8Y1hUsfV6A',
      lat: 33.5584969,
      lng: -7.648482,
      photo: { src: '/images/store/benjelloun.webp', width: 765, height: 1020, position: '50% 76%' },
    },
    {
      id: 'maarif',
      name: 'Wydad Store Maârif',
      district: 'Maârif',
      city: 'Casablanca',
      address: ['Rue Oumayma Sayah', 'Casablanca 20100'],
      hours: { opens: '10:00', closes: '20:00' },
      phone: '+212 5 22 95 14 86',
      mapsUrl: 'https://maps.app.goo.gl/CArgyxiaebXEWMCK9',
      lat: 33.588156,
      lng: -7.638935,
    },
  ] satisfies StoreLocation[] as StoreLocation[],
};

/** Opening hours shared by every store, or null when they differ */
export function sharedHours(locations: Pick<StoreLocation, 'hours'>[] = STORE.locations): StoreLocation['hours'] | null {
  const [first, ...rest] = locations;
  if (!first) return null;
  return rest.every((l) => l.hours.opens === first.hours.opens && l.hours.closes === first.hours.closes) ? first.hours : null;
}

/** Click-to-call link: `tel:` with the number's digits and leading + only */
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

/** Directions to the store in Google Maps (Maps URLs: no API key) */
export const directionsUrl = (l: Pick<StoreLocation, 'lat' | 'lng'>) => `https://www.google.com/maps/dir/?api=1&destination=${l.lat},${l.lng}`;

/** OpenStreetMap embed centred on the store with a marker (no API key, no account) */
export function mapEmbedUrl(l: Pick<StoreLocation, 'lat' | 'lng'>) {
  const dx = 0.006;
  const dy = 0.0035;
  const bbox = [l.lng - dx, l.lat - dy, l.lng + dx, l.lat + dy].map((n) => n.toFixed(6)).join(',');
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${l.lat},${l.lng}`;
}
