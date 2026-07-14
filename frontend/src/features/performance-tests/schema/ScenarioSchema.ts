import { z } from "zod";

export const scenarioSchema = z
  .object({
    name: z.string().min(3, "Name must be at least 3 characters"),
    description: z
      .string()
      .min(1, "Cucumber script is required")
      .refine(
        (value) =>
          /Feature:|Scenario:|Given |When |Then |And |But /m.test(value),
        "Must look like a valid Cucumber script"
      ),
    request_name: z.string().nullable().optional(),
    target_url: z.string().url("Please enter a valid URL (e.g., https://api.test.com)"),
    method: z.string().min(1, "HTTP method is required"),
    headers: z.string().nullable().optional(),
    query_params: z.string().nullable().optional(),
    body: z.string().nullable().optional(),
    import_source: z.string().nullable().optional(),

    test_type: z.enum(["LOAD", "STRESS", "SOAK", "RAMP_UP"]),
    users_count: z.number().min(1, "Must have at least 1 user"),
    duration_seconds: z.number().min(10, "Minimum duration is 10 seconds"),
    ramp_up_rate: z.number().min(0, "Ramp up rate must be 0 or more"),
    max_users: z.number().min(1, "Max users must be at least 1").nullable().optional(),
    step_increment: z.number().min(1, "Step increment must be at least 1").nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.test_type === "RAMP_UP") {
      if (data.max_users == null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["max_users"],
          message: "Max users is required for RAMP_UP",
        });
      }

      if (data.step_increment == null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["step_increment"],
          message: "Step increment is required for RAMP_UP",
        });
      }

      if (data.max_users != null && data.max_users <= data.users_count) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["max_users"],
          message: "Max users must be bigger than initial users",
        });
      }
    }

    if (data.test_type === "STRESS") {
      if (data.max_users != null && data.max_users <= data.users_count) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["max_users"],
          message: "Max users must be bigger than users count",
        });
      }
    }
  });

export type ScenarioFormData = z.infer<typeof scenarioSchema>;