"use server";

import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";

import { getDb } from "@/db";
import { entries } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { parseEntryInput, type EntryValues } from "@/lib/entry-format";
import { getExercise } from "@/lib/exercises";
import { getActiveWorkout } from "@/lib/workouts";

export type EntryFormState = { ok?: boolean; error?: string };
export type CreateEntryState = EntryFormState & { saved?: EntryValues };

function parseForm(formData: FormData) {
  const field = (name: string) => formData.get(name) as string | null;
  return parseEntryInput({
    date: field("date"),
    sets: field("sets"),
    reps: field("reps"),
    weight: field("weight"),
    note: field("note"),
  });
}

export async function createEntry(
  exerciseId: number,
  _prev: CreateEntryState,
  formData: FormData,
): Promise<CreateEntryState> {
  const user = await requireUser();
  if (!(await getExercise(user.id, exerciseId))) {
    return { error: "That exercise doesn't exist." };
  }
  const parsed = parseForm(formData);
  if (!parsed.ok) return { error: parsed.error };

  // Logged during a workout, it belongs to it, wherever it was logged from.
  const workout = await getActiveWorkout(user.id);
  await getDb()
    .insert(entries)
    .values({ userId: user.id, exerciseId, workoutId: workout?.id, ...parsed.values });
  refresh();
  return { ok: true, saved: parsed.values };
}

export async function updateEntry(
  entryId: number,
  _prev: EntryFormState,
  formData: FormData,
): Promise<EntryFormState> {
  const user = await requireUser();
  const parsed = parseForm(formData);
  if (!parsed.ok) return { error: parsed.error };

  // A form without the notes box leaves any saved note alone.
  const { note, ...numbers } = parsed.values;
  await getDb()
    .update(entries)
    .set(formData.has("note") ? { ...numbers, note } : numbers)
    .where(and(eq(entries.id, entryId), eq(entries.userId, user.id)));
  refresh();
  return { ok: true };
}

export async function deleteEntry(entryId: number) {
  const user = await requireUser();
  await getDb()
    .delete(entries)
    .where(and(eq(entries.id, entryId), eq(entries.userId, user.id)));
  refresh();
}
