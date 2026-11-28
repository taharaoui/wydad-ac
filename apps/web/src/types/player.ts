import { z } from 'zod';

export const PositionEnum = z.enum(['goalkeeper', 'defender', 'midfielder', 'forward']);
export type Position = z.infer<typeof PositionEnum>;

/** First-team player, from the Supabase table first_team_players */
export const PlayerSchema = z.object({
  id: z.string(),
  name: z.string(),
  number: z.number().int(),
  position: PositionEnum,
  /** As the club writes them ("El Mehdi" / "Benabid"); null until the database has the columns */
  first_name: z.string().nullable(),
  last_name: z.string().nullable(),
  /** Lettering on the back of the shirt, when set ("EL HASSOUNI") */
  jersey_name: z.string().nullable(),
  /** Shirt mockup (site path or URL), when there is one */
  jersey_image_url: z.string().nullable(),
});
export type Player = z.infer<typeof PlayerSchema>;
