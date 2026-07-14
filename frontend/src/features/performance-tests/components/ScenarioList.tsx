import React, { useState } from 'react';
import { useNavigate } from "react-router-dom";
import { ScenarioApi } from "../api/scenarioApi";
import { TestsApi } from "../api/testsApi";
import { Play, Trash2, Globe, Users, Edit3, ChevronRight } from "lucide-react";
import { IScenario } from '../types/IScenario';
import ScenarioUpdate from './ScenarioUpdate';
import ConfirmDeletionModal from '@/shared/ui/confirmDeletionModal';
import Spinner from '@/shared/ui/Spinner';

interface ScenarioListProps {
  scenarios: IScenario[];
  loading: boolean;
  refreshList: () => void;
}

export const ScenarioList = ({ scenarios, loading, refreshList }: ScenarioListProps) => {
  const [editingScenario, setEditingScenario] = useState<IScenario | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [scenarioToDelete, setScenarioToDelete] = useState<IScenario | null>(null);
  const [runningTest, setRunningTest] = useState(false);

  const navigate = useNavigate();

  const triggerDelete = (scenario: IScenario) => {
    setScenarioToDelete(scenario);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!scenarioToDelete?.id) return;

    try {
      await ScenarioApi.deleteScenario(scenarioToDelete.id);
      refreshList();
      setIsDeleteModalOpen(false);
      setScenarioToDelete(null);
    } catch (err: any) {
      alert(err.message || "Failed to delete scenario");
    }
  };

  const handleRunTest = async (scenarioId: string) => {
    try {
      setRunningTest(true);
      const test = await TestsApi.startTest(scenarioId);
      navigate(`/tests/${test.id}`);
    } catch (err: any) {
      alert(err.message || "Failed to start test");
      setRunningTest(false);
    }
  };

  if (runningTest) {
    return (
      <div className="w-full min-h-[60vh] flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="w-full py-20 flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
        <p className="text-slate-500 font-bold text-xs uppercase tracking-widest">
          Syncing Data...
        </p>
      </div>
    );
  }

  if (editingScenario) {
    return (
      <div className="animate-in fade-in slide-in-from-top-4 duration-500">
        <ScenarioUpdate
          initialData={editingScenario}
          onSuccess={() => {
            refreshList();
            setEditingScenario(null);
          }}
          onCancel={() => setEditingScenario(null)}
        />
      </div>
    );
  }

  if (scenarios.length === 0) {
    return (
      <div className="w-full p-12 border-2 border-dashed border-white/5 rounded-[2rem] text-center">
        <p className="text-slate-500 font-medium italic">
          No performance scenarios found.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <ConfirmDeletionModal
        isOpen={isDeleteModalOpen}
        itemName={scenarioToDelete?.name || ""}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
        {scenarios.map((scenario: IScenario) => (
          <div
            key={scenario.id}
            className="p-6 bg-black/40 backdrop-blur-xl border border-white/10 rounded-[2rem] hover:border-blue-500/40 transition-all duration-300 group shadow-xl"
          >
            <div className="flex justify-between items-start mb-5">
               <div>
                <h3 className="text-xl font-black text-white tracking-tight group-hover:text-blue-400 transition-colors">
                  {scenario.name}
                </h3>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-black border border-emerald-500/20 tracking-widest uppercase">
                    {scenario.method || "GET"}
                  </span>

                  {scenario.request_name && (
                    <span className="text-[11px] font-semibold text-slate-400">
                      {scenario.request_name}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500 mt-3 font-medium">
                  <Globe size={14} className="text-blue-500/50" />
                  <span className="truncate max-w-[260px]">{scenario.target_url}</span>
                </div>
              </div>

              <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-[10px] font-black border border-blue-500/20 tracking-widest uppercase">
                {scenario.test_type}
              </span>
            </div>

            <div className="flex items-center gap-6 mb-6 px-1">
              <div className="flex items-center gap-2">
                <Users size={16} className="text-slate-400" />
                <span className="text-sm font-bold text-slate-200">
                  {scenario.users_count}{" "}
                  <span className="text-slate-500 font-medium">VUs</span>
                </span>
              </div>

              <div className="h-4 w-[1px] bg-white/10" />

              <div className="text-sm font-bold text-slate-200">
                {scenario.duration_seconds}{" "}
                <span className="text-slate-500 font-medium">s</span>
              </div>
            </div>
            <div className="mb-6 px-1 flex items-center gap-2 text-[11px] text-slate-500 font-medium">
              <ChevronRight size={13} className="text-blue-500/50" />
              <span>
                Source: {scenario.import_source || "postman"}
              </span>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handleRunTest(scenario.id)}
                className="cursor-pointer flex-1 flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-black rounded-xl transition-all shadow-lg shadow-blue-900/20 active:scale-95 uppercase tracking-wider"
              >
                <Play size={14} fill="currentColor" />
                Run Test
              </button>

              <button
                onClick={() => setEditingScenario(scenario)}
                className="p-3 bg-slate-950/50 hover:bg-blue-500/10 text-slate-500 cursor-pointer hover:text-blue-400 rounded-xl transition-all border border-white/5 hover:border-blue-500/20 active:scale-95"
              >
                <Edit3 size={18} />
              </button>

              <button
                onClick={() => triggerDelete(scenario)}
                className="p-3 bg-slate-950/50 hover:bg-red-500/10 cursor-pointer text-slate-500 hover:text-red-400 rounded-xl transition-all border border-white/5 hover:border-red-500/20 active:scale-95"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};