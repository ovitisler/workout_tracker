CREATE TABLE "workout_routines" (
	"workout_id" integer NOT NULL,
	"routine_id" integer NOT NULL,
	CONSTRAINT "workout_routines_workout_id_routine_id_pk" PRIMARY KEY("workout_id","routine_id")
);
--> statement-breakpoint
ALTER TABLE "workout_routines" ADD CONSTRAINT "workout_routines_workout_id_workouts_id_fk" FOREIGN KEY ("workout_id") REFERENCES "public"."workouts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workout_routines" ADD CONSTRAINT "workout_routines_routine_id_routines_id_fk" FOREIGN KEY ("routine_id") REFERENCES "public"."routines"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
INSERT INTO "workout_routines" ("workout_id", "routine_id") SELECT "id", "routine_id" FROM "workouts" WHERE "routine_id" IS NOT NULL;--> statement-breakpoint
ALTER TABLE "workouts" DROP CONSTRAINT "workouts_routine_id_routines_id_fk";
--> statement-breakpoint
ALTER TABLE "workouts" DROP COLUMN "routine_id";
