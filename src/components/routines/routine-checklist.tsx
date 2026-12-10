"use client";

import { Play, Plus, Square } from "lucide-react";
import Link from "next/link";

import { addRoutineToWorkout, finishWorkout, startWorkout } from "@/components/routines/actions";
import { formatDay, formatEntry } from "@/lib/entry-format";
import type { RoutineExercise } from "@/lib/routines";
import { useLocalToday } from "@/lib/use-local-today";

// Where this routine stands with the workout in progress: "none" (no workout),
// "active" (the workout covers this routine, so exercises tick off), or a
// workout covering other routines, named here.
export type RoutineWorkoutState = "none" | "active" | { otherRoutines: string };

// The gym view: start a workout, then tap an exercise to log it; it's checked
// once it's been logged in the workout. A workout can cover several routines,
// and an exercise in more than one is checked in all of them.
export function RoutineChecklist({
  routineId,
  items,
  workout,
}: {
  routineId: number;
  items: RoutineExercise[];
  workout: RoutineWorkoutState;
}) {
  const today = useLocalToday();
  const active = workout === "active";
  const done = items.filter((item) => item.inWorkout).length;
  const buttonClass =
    "flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 font-medium text-white active:bg-blue-700 dark:bg-blue-500 dark:text-white";
  const secondaryClass =
    "w-full rounded-lg border border-zinc-300 py-2.5 text-sm font-medium text-zinc-950 active:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-50 dark:active:bg-zinc-900";

  return (
    <div className="flex flex-col gap-2">
      {active ? (
        <form action={finishWorkout}>
          <button type="submit" className={buttonClass}>
            <Square className="size-4" aria-hidden />
            Finish workout
          </button>
        </form>
      ) : workout === "none" ? (
        <form action={startWorkout.bind(null, routineId)}>
          <button type="submit" className={buttonClass}>
            <Play className="size-4" aria-hidden />
            Start workout
          </button>
        </form>
      ) : (
        <>
          <form action={addRoutineToWorkout.bind(null, routineId)}>
            <button type="submit" className={buttonClass}>
              <Plus className="size-4" aria-hidden />
              Add to {workout.otherRoutines} workout
            </button>
          </form>
          <form action={startWorkout.bind(null, routineId)}>
            <button type="submit" className={secondaryClass}>
              Start a separate workout instead
            </button>
            <p className="mt-1 text-center text-xs text-zinc-500">
              This ends your {workout.otherRoutines} workout.
            </p>
          </form>
        </>
      )}
      <p className="text-sm text-zinc-500" aria-live="polite">
        {active
          ? `${done} of ${items.length} done · tap an exercise to log it`
          : "Tap an exercise to log it"}
      </p>
      <ul className="divide-y divide-zinc-200 overflow-hidden rounded-lg bg-white dark:divide-zinc-800 dark:bg-zinc-900">
        {items.map((item) => {
          const isDone = item.inWorkout;
          return (
            <li key={item.id}>
              <Link
                href={`/routines/${routineId}/${item.id}`}
                className="flex items-center gap-3 px-3 py-3 active:bg-zinc-100 dark:active:bg-zinc-800"
              >
                <span
                  aria-label={isDone ? "Done" : "Not done"}
                  className={
                    isDone
                      ? "flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm text-white dark:bg-blue-500 dark:text-white"
                      : "size-6 shrink-0 rounded-full border-2 border-zinc-300 dark:border-zinc-600"
                  }
                >
                  {isDone && "✓"}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-zinc-950 dark:text-zinc-50">{item.name}</span>
                  <span className="block truncate text-sm text-zinc-500">
                    {item.latest
                      ? `${isDone ? "Today" : "Last"}: ${formatEntry(item.latest)}${isDone ? "" : ` · ${formatDay(item.latest.date, today || item.latest.date)}`}`
                      : "Not logged yet"}
                  </span>
                </span>
                <span className="shrink-0 text-zinc-400" aria-hidden>
                  ›
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
