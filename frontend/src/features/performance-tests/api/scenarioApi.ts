// src/features/scenarios/api/ScenarioApi.ts
import { ENV } from "@/app/config/env";
import { IScenario, IScenarioCreate } from "../types/IScenario";
import { getAuthHeader } from "@/shared/hooks/helper";

export const ScenarioApi = {
  // Get all Scenarios for the "View Scenario" page
  getScenarios: async () => {
    const response = await fetch(`${ENV.API_URL}/scenarios`, {
      method: "GET",
      headers: getAuthHeader(),
    });

    if (response.status === 401) {
      window.location.href = "/login";
      throw new Error("Session expired");
    }

    if (!response.ok) throw new Error("Failed to load scenarios");
    return response.json();
  },

  deleteScenario: async (id: string) => {
    console.log("Attempting to delete scenario with ID:", id);

    const response = await fetch(`${ENV.API_URL}/scenarios/${id}`, {
      method: "DELETE",
      headers: getAuthHeader(),
    });

    if (response.status === 401) {
      window.location.href = "/login";
      throw new Error("Session expired. Please login again.");
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || "Failed to delete scenario from server");
    }

    return true;
  },

  UpdateScenario: async (id: string, data: IScenarioCreate) => {
    const response = await fetch(`${ENV.API_URL}/scenarios/${id}`, {
      method: "PATCH",
      headers: getAuthHeader(),
      body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error("Failed to update scenario");
    return response.json();
  },

  createScenario: async (data: IScenarioCreate) => {
    const response = await fetch(`${ENV.API_URL}/scenarios`, {
      method: "POST",
      headers: getAuthHeader(),
      body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error("Failed to save scenario");
    return response.json();
  },

  importPostmanScenario: async (data: {
    collection: Record<string, unknown>;
    request_name?: string | null;
    name: string;
    description?: string | null;
    test_type: string;
    users_count: number;
    duration_seconds: number;
    ramp_up_rate: number;
    max_users?: number | null;
    step_increment?: number | null;
  }) => {
    console.log("🚀 IMPORT PAYLOAD:", data);
    console.log("🚀 IMPORT HEADERS:", getAuthHeader());
    console.log("🚀 IMPORT URL:", `${ENV.API_URL}/scenarios/import-postman`);
    const response = await fetch(`${ENV.API_URL}/scenarios/import-postman`, {
      method: "POST",
      headers: getAuthHeader(),
      body: JSON.stringify(data),
    });

    if (response.status === 401) {
      window.location.href = "/login";
      throw new Error("Session expired");
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || "Failed to import Postman scenario");
    }

    return response.json();
  },
};