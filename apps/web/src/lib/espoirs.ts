import type { Position } from '@/types';

/**
 * All that TheStatsAPI holds on "Wydad AC Espoir" (tm_83439338), read on 1 Dec 2026: eight players
 * and the ground. It has no game, table, staff or photo of the team. Missing details stay missing.
 * Shown until the club enters the squad in the admin (players of the team "wydad-espoirs").
 */
export interface EspoirsPlayer {
  id: string;
  name: string;
  number: number | null;
  position: Position | null;
  /** YYYY-MM-DD */
  birthDate?: string;
  /** ISO 3166 country code */
  nationality?: string;
  heightCm?: number;
}

export const ESPOIRS_SQUAD: EspoirsPlayer[] = [
  { id: 'pl_79510634', name: 'Aymen El Jaafary', number: null, position: 'goalkeeper', birthDate: '2004-08-28', nationality: 'MA' },
  { id: 'pl_85279745', name: 'Driss El Mahdaoui', number: 30, position: 'defender', birthDate: '2005-07-13', nationality: 'MA' },
  { id: 'pl_46816818', name: 'Mohamed Mounssef', number: null, position: 'midfielder', birthDate: '2008-06-12', nationality: 'MA' },
  { id: 'pl_4747265', name: 'Abdoulaye Coulibaly', number: null, position: 'forward', nationality: 'ML' },
  { id: 'pl_63843569', name: 'Chamss Eddine El Allaly', number: null, position: 'forward', birthDate: '2006-06-20', nationality: 'MA', heightCm: 187 },
  { id: 'pl_26371135', name: 'Salman Rihani', number: null, position: 'forward', birthDate: '2005-07-18', nationality: 'MA' },
  { id: 'pl_63823541', name: 'Brahim El Afouri', number: null, position: null, nationality: 'MA' },
  { id: 'pl_51313372', name: 'Omar Farouk Roussafi', number: null, position: null },
];

export const ESPOIRS_GROUND = { name: 'Wydad AC Academy', city: 'Casablanca', capacity: 3000 };
