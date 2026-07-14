import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { TestsApi } from "../api/testsApi";
import { ITest } from "../types/testTypes";

const statusClasses: Record<string, string> = {
  QUEUED: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  STARTING: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  RUNNING: "bg-green-500/10 text-green-400 border-green-500/20",
  DONE: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  FAILED: "bg-red-500/10 text-red-400 border-red-500/20",
  STOPPED: "bg-slate-500/10 text-slate-300 border-slate-500/20",
};

const GRAFANA_BASE_URL =
  "http://localhost:3000/d/ad8hgcx/perflab-dashboard?orgId=1&from=now-1h&to=now&timezone=browser&kiosk=1&refresh=5s";

const Dashboard = () => {
  const [tests, setTests] = useState<ITest[]>([]);
  const [loading, setLoading] = useState(true);
  const [stoppingTestId, setStoppingTestId] = useState<string | null>(null);
  const [expandedTestId, setExpandedTestId] = useState<string | null>(null);

  const fetchTests = async () => {
    try {
      const data = await TestsApi.getTests();
      setTests(data);
    
    } catch (err: any) {
      alert(err.message || "Failed to load tests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTests();

  const interval = setInterval(fetchTests, 5000); // refresh every 5s

  return () => clearInterval(interval);
  }, []);

  const handleStopTest = async (testId: string) => {
    try {
      setStoppingTestId(testId);
      await TestsApi.stopTest(testId);
      await fetchTests();
    } catch (err: any) {
      alert(err.message || "Failed to stop test");
    } finally {
      setStoppingTestId(null);
    }
  };

  const toggleGrafana = (testId: string) => {
    setExpandedTestId((prev) => (prev === testId ? null : testId));
  };

  const buildGrafanaUrl = (testId: string) => {
    return `${GRAFANA_BASE_URL}&var-test_id=${encodeURIComponent(testId)}`;
  };

  if (loading) {
    return (
      <div className="w-full py-20 flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
        <p className="text-slate-500 font-bold text-xs uppercase tracking-widest">
          Loading Tests...
        </p>
      </div>
    );
  }

  if (tests.length === 0) {
    return (
      <div className="w-full p-12 border-2 border-dashed border-white/5 rounded-[2rem] text-center mt-10">
        <p className="text-slate-500 font-medium italic">
          No test executions found yet.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full mt-8">
      <div className="mb-8">
        <h1 className="text-4xl font-black text-white tracking-tighter uppercase">
          Tests <span className="text-blue-500">Dashboard</span>
        </h1>
        <p className="text-slate-400 font-medium">
          Review your latest performance test executions and monitor live metrics.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {tests.map((test) => {
          const testId = String(test.id);
          const isRunning =
            test.status === "RUNNING" ||
            test.status === "STARTING" ||
            test.status === "QUEUED";

          const isExpanded = expandedTestId === testId;
       
          const grafanaUrl = buildGrafanaUrl(testId);
         

          return (
            <div
              key={testId}
              className="p-6 bg-black/40 backdrop-blur-xl border border-white/10 rounded-[2rem] hover:border-blue-500/30 transition-all duration-300 shadow-xl"
            >
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-5">
                <div>
                  <h3 className="text-xl font-black text-white tracking-tight">
                    {test.scenario_name}
                  </h3>
                  <p className="text-slate-500 text-sm mt-2 break-all">
                    {test.target_url}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                  <p className="text-[10px] font-black text-slate-500 uppercase mb-1">
                    Users
                  </p>
                  <p className="text-white text-lg font-bold">{test.users_count}</p>
                </div>

                <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                  <p className="text-[10px] font-black text-slate-500 uppercase mb-1">
                    Duration
                  </p>
                  <p className="text-white text-lg font-bold">
                    {test.duration_seconds}s
                  </p>
                </div>

                <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                  <p className="text-[10px] font-black text-slate-500 uppercase mb-1">
                    Started
                  </p>
                  <p className="text-white text-sm font-medium">
  {test.started_at
    ? new Date(test.started_at).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—"}
</p>
                </div>

                <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                  <p className="text-[10px] font-black text-slate-500 uppercase mb-1">
                    Ended
                  </p>
                 <p className="text-white text-sm font-medium">
  {test.ended_at
    ? new Date(test.ended_at).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—"}
</p>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-3">
                <button
                  onClick={() => toggleGrafana(testId)}
                  className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white text-xs font-black rounded-xl transition-all border border-white/10 active:scale-95 uppercase tracking-wider"
                >
                  {isExpanded ? "Hide Metrics" : "Show Metrics"}
                </button>

                {isRunning && (
                  <button
                    onClick={() => handleStopTest(testId)}
                    disabled={stoppingTestId === testId}
                    className="px-6 py-3 bg-red-600 hover:bg-red-500 disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-black rounded-xl transition-all shadow-lg shadow-red-900/20 active:scale-95 uppercase tracking-wider"
                  >
                    {stoppingTestId === testId ? "Stopping..." : "Stop"}
                  </button>
                )}

                <Link
                  to={`/tests/${testId}`}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-black rounded-xl transition-all shadow-lg shadow-blue-900/20 active:scale-95 uppercase tracking-wider"
                >
                  View Details
                </Link>
              </div>

              {isExpanded && (
                <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-white/10 bg-black/30">
                  <iframe
                    title={`grafana-${testId}`}
                    src={grafanaUrl}
                    className="w-full h-[700px] bg-black"
                    style={{ border: "none" }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Dashboard;