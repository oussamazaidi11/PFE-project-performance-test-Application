import React, { useEffect, useState } from "react";
import { ScenarioList } from "../components/ScenarioList";
import { ScenarioApi } from "../api/scenarioApi";
import { IScenario } from "../types/IScenario";

const ScenarioView = () => {
  const [scenarios, setScenarios] = useState<IScenario[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchScenarios = async () => {
    try {
      const data = await ScenarioApi.getScenarios();
      setScenarios(data);
    } catch (err) {
      console.error("Failed to load scenarios", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScenarios();
  }, []);

  return (
    <div>
      <div className="mt-10">
        <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-6">
          Your Performance <span className="text-blue-500">Scenarios</span>
        </h2>

        <ScenarioList
          scenarios={scenarios}
          loading={loading}
          refreshList={fetchScenarios}
        />
      </div>
    </div>
  );
};

export default ScenarioView;