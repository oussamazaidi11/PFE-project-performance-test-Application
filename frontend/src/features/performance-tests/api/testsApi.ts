import { http } from "../../../shared/api/http";
import { ITest } from "../types/testTypes";

export const TestsApi = {
  startTest: async (scenarioId: string): Promise<ITest> => {
    return await http.post("/tests", {
      scenario_id: scenarioId,
    });
  },

  getTests: async (): Promise<ITest[]> => {
    return await http.get("/tests");
  },

  getTestById: async (testId: string): Promise<ITest> => {
    return await http.get(`/tests/${testId}`);
  },

  stopTest: async (testId: string): Promise<ITest> => {
    return await http.post(`/tests/${testId}/stop`);
    
  },
};