export interface IScenarioCreate {
  name: string;
  description: string;

  request_name?: string | null;
  target_url: string;
  method: string;
  headers?: string | null;
  query_params?: string | null;
  body?: string | null;
  import_source?: string | null;

  test_type: "LOAD" | "STRESS" | "SOAK" | "RAMP_UP";
  users_count: number;
  duration_seconds: number;
  ramp_up_rate: number;
  max_users?: number | null;
  step_increment?: number | null;
}

export interface IScenario extends IScenarioCreate {
  id: string;
  tester_id?: string;
  updated_at?: string;
  created_at: string;
}