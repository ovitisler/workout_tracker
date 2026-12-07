import "server-only";

import { and, eq, isNull, lte, sql } from "drizzle-orm";

import { getDb } from "@/db";
import { routines, workouts } from "@/db/schema";
import { WORKOUT_TTL_MS } from "@/lib/workout-expiry";

// Ends any of the user's workouts that have run past the time limit, stamping
// them with the moment they expired rather than now.
async function endExpiredWorkouts(userId: string) {
  const cutoff = new Date(Date.now() - WORKOUT_TTL_MS);
  await getDb()
    .update(workouts)
    .set({ endedAt: sql`${workouts.startedAt} + make_interval(secs => ${WORKOUT_TTL_MS / 1000}::double precision)` })
    .where(and(eq(workouts.userId, userId), isNull(workouts.endedAt), lte(workouts.startedAt, cutoff)));
}

// The user's workout in progress, if any, with the name of the routine it was
// started from (null if that routine has since been deleted).
export async function getActiveWorkout(userId: string) {
  await endExpiredWorkouts(userId);
  return getDb()
    .select({
      id: workouts.id,
      routineId: workouts.routineId,
      routineName: routines.name,
      startedAt: workouts.startedAt,
    })
    .from(workouts)
    .leftJoin(routines, eq(routines.id, workouts.routineId))
    .where(and(eq(workouts.userId, userId), isNull(workouts.endedAt)))
    .then(([row]) => row);
}

export type ActiveWorkout = NonNullable<Awaited<ReturnType<typeof getActiveWorkout>>>;
