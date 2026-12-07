// A workout that's never finished ends itself this long after it started, so
// a forgotten one doesn't linger as "active". No server or database imports.
export const WORKOUT_TTL_MS = 6 * 60 * 60 * 1000;

// When a workout started at `startedAt` stops being active.
export function workoutExpiresAt(startedAt: Date) {
  return new Date(startedAt.getTime() + WORKOUT_TTL_MS);
}

export function isWorkoutExpired(startedAt: Date, now = new Date()) {
  return now.getTime() >= workoutExpiresAt(startedAt).getTime();
}
