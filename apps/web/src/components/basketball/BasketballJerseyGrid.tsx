'use client';

import { useState } from 'react';
import { JerseyFlipCard } from '@/components/team/JerseyFlipCard';
import { splitName } from '@/components/team/SquadGrid';

/** The basketball kit (made with Higgsfield from the football kit, without the sponsor), blank */
const FRONT = '/assets/jerseys/basketball-front.webp';
const BACK = '/assets/jerseys/basketball-back.webp';

export interface BasketballCard {
  id: string;
  name: string;
  number: number | null;
  /** The position as shown, already translated */
  position?: string;
}

/**
 * The basketball squad as shirt cards, like the first team's: the jersey turns to the player's
 * back (hover, tap, Enter). Name and number are printed by the site on the blank kit, so every
 * player, including those entered in the admin, gets his own shirt.
 */
export function BasketballJerseyGrid({ players, backAlt }: { players: BasketballCard[]; backAlt: string }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
      {players.map((p) => {
        const [firstName, lastName] = splitName(p.name);
        return (
          <li key={p.id}>
            <JerseyFlipCard
              player={{
                id: p.id,
                firstName,
                lastName,
                number: p.number,
                position: null,
                positionLabel: p.position,
                profile: false,
                back: { src: BACK, alt: backAlt },
                print: { name: lastName || firstName, number: p.number },
              }}
              front={FRONT}
              selected={selectedId === p.id}
              onToggle={() => setSelectedId((current) => (current === p.id ? null : p.id))}
            />
          </li>
        );
      })}
    </ul>
  );
}
