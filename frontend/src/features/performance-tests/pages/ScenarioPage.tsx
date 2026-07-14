import React, { useState, useEffect } from "react";
import ScenarioConfig from "../components/ScenarioConfig";
import { ScenarioApi } from "../api/scenarioApi";
import { IScenario } from "../types/IScenario";

const ScenarioPage = () => {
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
    <div className="space-y-10 pb-20">
      <ScenarioConfig onScenarioCreated={fetchScenarios} />
    </div>
  );
};

export default ScenarioPage;