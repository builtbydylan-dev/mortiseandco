/*
 * How long the walk on the About page is, in screens of scrolling. There are four stops: outside, and in each
 * of the three rooms.
 */

export const STOPS = 4;
/** At each stop, the camera stands still for this long while the light moves. */
export const STAND = [0.04, 0.44, 0.44, 0.6];
/** The way from each stop to the next, and out through the last door. */
export const WALK = [0.62, 0.62, 0.62, 0.7];
/** At the end there's only daylight, and the rest of the page slides over it. */
export const TAIL = 0.5;

export const LENGTH = [...STAND, ...WALK, TAIL].reduce((a, b) => a + b);
