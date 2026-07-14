export type TestStatus =
  | "QUEUED"
  | "STARTING"
  | "RUNNING"
  | "DONE"
  | "FAILED"
  | "STOPPED";

export type TestType =
  | "LOAD"
  | "STRESS"
  | "SOAK"
  | "RAMP_UP";

export interface ITest {
  message: string;
  id: string;
  scenario_id: string;
  tester_id: string;

  status: TestStatus;
  validation_passed: boolean | null;
  error_message: string | null;

  scenario_name: string;
  target_url: string;
  test_type: TestType;
  users_count: number;
  duration_seconds: number;
  ramp_up_rate: number;
  max_users?: number | null;
  step_increment?: number | null;

  created_at: string;
  started_at: string | null;
  ended_at: string | null;
}