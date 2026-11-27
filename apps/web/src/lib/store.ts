/**
 * Wydad Official Store: every detail shown on /boutique lives here. Names, addresses and phone
 * numbers are written exactly as the club gives them.
 */

export interface StoreLocation {
  id: string;
  name: string;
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
}

export const STORE = {
  name: 'Wydad Official Store',
  /** Store logo (public/store); the crest stands in until the composed logo is added */
  logo: { src: '/images/wydad-crest-white.svg', width: 220, height: 280 },
  instagram: { handle: 'wydadofficialstore', url: 'https://www.instagram.com/wydadofficialstore/' },
  locations: [
    {
      id: 'benjelloun',
      name: 'Wydad Store Benjelloun',
      address: ['Complexe Sportif Hadj Mohamed Benjelloun', 'Casablanca'],
      hours: { opens: '10:00', closes: '20:00' },
      phone: '+212 7 00 19 37 20',
      mapsUrl: 'https://maps.app.goo.gl/4v2hSiA8Y1hUsfV6A',
      lat: 33.5584969,
      lng: -7.648482,
    },
    {
      id: 'maarif',
      name: 'Wydad Store Maârif',
      address: ['Rue Oumayma Sayah', 'Casablanca 20100'],
      hours: { opens: '10:00', closes: '20:00' },
      phone: '+212 5 22 95 14 86',
      mapsUrl: 'https://maps.app.goo.gl/CArgyxiaebXEWMCK9',
      lat: 33.588156,
      lng: -7.638935,
    },
  ] satisfies StoreLocation[],
};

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
