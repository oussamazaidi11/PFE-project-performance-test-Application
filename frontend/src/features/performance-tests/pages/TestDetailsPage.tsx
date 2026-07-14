import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { TestsApi } from "../api/testsApi";
import { ITest } from "../types/testTypes";
import GenerateReportModal from "@/shared/ui/GeneratereportModal";

const statusClasses: Record<string, string> = {
  QUEUED: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  STARTING: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  RUNNING: "bg-green-500/10 text-green-400 border-green-500/20",
  DONE: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  FAILED: "bg-red-500/10 text-red-400 border-red-500/20",
  STOPPED: "bg-slate-500/10 text-slate-300 border-slate-500/20",
};
const formatDate = (date: string | number | Date | null ) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const labelClass =
  "text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2";
const valueClass = "text-white text-sm md:text-base font-medium break-all";

const TestDetailsPage = () => {
  const { id } = useParams<{ id: string }>();

  const [test, setTest] = useState<ITest | null>(null);
  const [loading, setLoading] = useState(true);
const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const fetchTest = async () => {
    if (!id) return;

    try {
      const data = await TestsApi.getTestById(id);
      setTest(data);
    } catch (err: any) {
      alert(err.message || "Failed to fetch test");
    } finally {
      setLoading(false);
    }
  };
  

  const handleStopTest = async () => {
    if (!id) return;

    try {
      const updated = await TestsApi.stopTest(id);
      setTest(updated);
     window.location.href = `/dashboard`;
    } catch (err: any) {
      alert(err.message || "Failed to stop test");
    }
  };

  useEffect(() => {
    fetchTest();
  }, [id]);

  useEffect(() => {
    if (!test) return;

    if (test.status === "RUNNING" || test.status === "STARTING") {
      const interval = setInterval(fetchTest, 3000);
      return () => clearInterval(interval);
    }
  }, [test]);

  if (loading) {
    return (
      <div className="w-full py-24 flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
        <p className="text-slate-500 font-bold text-xs uppercase tracking-widest">
          Loading Test Details...
        </p>
      </div>
    );
  }

  if (!test) {
    return (
      <div className="w-full mt-10 p-10 rounded-[2rem] border border-red-500/20 bg-red-500/5 text-center">
        <p className="text-red-400 text-lg font-bold">Test not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full text-white bg-slate-950 bg-[radial-gradient(circle_at_top,_rgba(37,99,235,0.25),_transparent_35%)] px-4 py-8">
      <div className="mb-8 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase">
            Test <span className="text-blue-500">Details</span>
          </h1>
          <p className="text-slate-400 font-medium mt-2">
            Review execution info, configuration, timing, and runtime state.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-[10px] font-black border border-blue-500/20 tracking-widest uppercase">
            {test.test_type}
          </span>

          <span
            className={`px-3 py-1 rounded-full text-[10px] font-black border tracking-widest uppercase ${
              statusClasses[test.status] || "bg-white/5 text-white border-white/10"
            }`}
          >
            {test.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <div className="p-6 bg-black/40 backdrop-blur-xl border border-white/10 rounded-[2rem] shadow-xl">
            <h2 className="text-lg font-black tracking-wide uppercase mb-5">
              Overview
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                <p className={labelClass}>Scenario</p>
                <p className={valueClass}>{test.scenario_name}</p>
              </div>

              <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                <p className={labelClass}>Target URL</p>
                <p className={valueClass}>{test.target_url}</p>
              </div>

              <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                <p className={labelClass}>Status</p>
                <p className="text-white text-base font-bold">{test.status}</p>
              </div>

              <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                <p className={labelClass}>Type</p>
                <p className={valueClass}>{test.test_type}</p>
              </div>
            </div>
          </div>

          <div className="p-6 bg-black/40 backdrop-blur-xl border border-white/10 rounded-[2rem] shadow-xl">
            <h2 className="text-lg font-black tracking-wide uppercase mb-5">
              Configuration
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                <p className={labelClass}>Users</p>
                <p className="text-white text-2xl font-black">{test.users_count}</p>
              </div>

              <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                <p className={labelClass}>Duration</p>
                <p className="text-white text-2xl font-black">
                  {test.duration_seconds}s
                </p>
              </div>

              <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                <p className={labelClass}>Ramp Up</p>
                <p className="text-white text-2xl font-black">
                  {test.ramp_up_rate}
                </p>
              </div>

              <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                <p className={labelClass}>Max Users</p>
                <p className="text-white text-2xl font-black">
                  {test.max_users ?? "—"}
                </p>
              </div>

              <div className="bg-white/5 p-5 rounded-2xl border border-white/5 sm:col-span-2 lg:col-span-4">
                <p className={labelClass}>Step Increment</p>
                <p className={valueClass}>{test.step_increment ?? "—"}</p>
              </div>
            </div>
          </div>

          <div className="p-6 bg-black/40 backdrop-blur-xl border border-white/10 rounded-[2rem] shadow-xl">
            <h2 className="text-lg font-black tracking-wide uppercase mb-5">
              Timeline
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                <p className={labelClass}>Created</p>
                  <p className={valueClass}>{formatDate(test.created_at)}</p>
              </div>

              <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                <p className={labelClass}>Started</p>
                <p className={valueClass}>{formatDate(test.started_at)}</p>
              </div>

              <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                <p className={labelClass}>Ended</p>
              <p className={valueClass}>{formatDate(test.ended_at)}</p>
              </div>
            </div>
          </div>

          {test.error_message && (
            <div className="p-6 rounded-[2rem] border border-red-500/20 bg-red-500/5 shadow-xl">
              <h2 className="text-lg font-black tracking-wide uppercase mb-3 text-red-400">
                Error
              </h2>
              <p className="text-red-300 break-all">{test.error_message}</p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="p-6 bg-black/40 backdrop-blur-xl border border-white/10 rounded-[2rem] shadow-xl">
            <h2 className="text-lg font-black tracking-wide uppercase mb-5">
              Execution State
            </h2>

            <div className="space-y-4">
              <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                <p className={labelClass}>Current Status</p>
                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full text-[10px] font-black border tracking-widest uppercase ${
                      statusClasses[test.status] || "bg-white/5 text-white border-white/10"
                    }`}
                  >
                    {test.status}
                  </span>
                </div>
              </div>

              <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                <p className={labelClass}>Scenario Name</p>
                <p className={valueClass}>{test.scenario_name}</p>
              </div>

              <div className="bg-white/5 p-5 rounded-2xl border border-white/5">
                <p className={labelClass}>Target</p>
                <p className={valueClass}>{test.target_url}</p>
              </div>
            </div>
          </div>

          {(test.status === "RUNNING" || test.status === "STARTING") && (
            <div className="p-6 bg-black/40 backdrop-blur-xl border border-white/10 rounded-[2rem] shadow-xl">
              <h2 className="text-lg font-black tracking-wide uppercase mb-4">
                Actions
              </h2>

              <button
                onClick={handleStopTest}
                className="w-full px-6 py-4 bg-red-600 hover:bg-red-500 rounded-2xl font-black uppercase tracking-wider transition-all shadow-lg shadow-red-900/20 active:scale-[0.98]"
              >
                Stop Test
              </button>
         
            </div>
          )}
          {(test.status==="DONE" || test.status === "STOPPED" )&&(
           <div className="p-6 bg-black/40 backdrop-blur-xl border border-white/10 rounded-[2rem] shadow-xl">
              <h2 className="text-lg font-black tracking-wide uppercase mb-4">
                Extract your report
              </h2>
        <button
        onClick={() => setIsReportModalOpen(true)}
        className="w-full px-6 py-4 bg-blue-600 hover:bg-blue-500 rounded-2xl font-black uppercase tracking-wider transition-all shadow-lg shadow-blue-900/20 active:scale-[0.98]"
      >
        Generate Report
      </button>

             
         
            </div>
          )}
        </div>
      </div>
    <GenerateReportModal
  test={test}
  isOpen={isReportModalOpen}
  onClose={() => setIsReportModalOpen(false)}
/>
    </div>
  );
};

export default TestDetailsPage;