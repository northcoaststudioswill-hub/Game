import { CAST } from '../cast.js';
/** The body's id for a name in the cast. */
export const keyOf = (k) => CAST[k]?.id || null;
