import "server-only";

import { and, asc, eq, isNull, lte, sql } from "drizzle-orm";

import { getDb } from "@/db";
import { routines, workoutRoutines, workouts } from "@/db/schema";
import { WORKOUT_TTL_MS } from "@/lib/workout-expiry";

// Ends any of the user's workouts that have run past the time limit, stamping
// them with the moment they expired rather than now.
async function endExpiredWorkouts(userId: string) {
  const cutoff = new Date(Date.now() - WORKOUT_TTL_MS);
  await getDb()
    .update(workouts)
    .set({
      endedAt: sql`${workouts.startedAt} + make_interval(secs => ${WORKOUT_TTL_MS / 1000}::double precision)`,
    })
    .where(and(eq(workouts.userId, userId), isNull(workouts.endedAt), lte(workouts.startedAt, cutoff)));
}

// The user's workout in progress, if any, with the routines it covers (in the
// order they were added).
export async function getActiveWorkout(userId: string) {
  await endExpiredWorkouts(userId);
  const db = getDb();
  const [workout] = await db
    .select({ id: workouts.id, startedAt: workouts.startedAt })
    .from(workouts)
    .where(and(eq(workouts.userId, userId), isNull(workouts.endedAt)));
  if (!workout) return undefined;

  const covered = await db
    .select({ id: routines.id, name: routines.name })
    .from(workoutRoutines)
    .innerJoin(routines, eq(routines.id, workoutRoutines.routineId))
    .where(eq(workoutRoutines.workoutId, workout.id))
    .orderBy(asc(routines.position), asc(routines.id));
  return { ...workout, routines: covered };
}

export type ActiveWorkout = NonNullable<Awaited<ReturnType<typeof getActiveWorkout>>>;
