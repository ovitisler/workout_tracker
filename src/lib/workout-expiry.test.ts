import { describe, expect, it } from "vitest";

import { isWorkoutExpired, WORKOUT_TTL_MS, workoutExpiresAt } from "./workout-expiry";

const start = new Date("2026-12-07T14:00:00Z");

describe("workout expiry", () => {
  it("is six hours after the start", () => {
    expect(WORKOUT_TTL_MS).toBe(6 * 60 * 60 * 1000);
    expect(workoutExpiresAt(start).toISOString()).toBe("2026-12-07T20:00:00.000Z");
  });

  it("is active until the six hours are up", () => {
    expect(isWorkoutExpired(start, new Date("2026-12-07T14:00:00Z"))).toBe(false);
    expect(isWorkoutExpired(start, new Date("2026-12-07T19:59:59Z"))).toBe(false);
  });

  it("is expired from exactly six hours on", () => {
    expect(isWorkoutExpired(start, new Date("2026-12-07T20:00:00Z"))).toBe(true);
    expect(isWorkoutExpired(start, new Date("2026-12-08T00:00:00Z"))).toBe(true);
  });
});
