import {
  Activity,
  BarChart3,
  Database,
  Gauge,
  Layers3,
  PlayCircle,
  ShieldCheck,
  Workflow,
} from "lucide-react";

export const HomePage = () => {
  return (
    <>
      <section
        id="home"
        className="relative min-h-screen flex items-center justify-center px-6 overflow-hidden bg-black/40 backdrop-blur-xl"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.18),transparent_35%),radial-gradient(circle_at_bottom,rgba(14,165,233,0.12),transparent_30%)]" />

        <div className="relative z-10 max-w-6xl mx-auto text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-1.5 text-sm font-medium text-blue-300 backdrop-blur-md">
            <Workflow size={16} />
            Advanced Web Performance Testing Platform
          </p>

          <h1 className="mt-8 text-5xl md:text-7xl font-black tracking-tight text-white leading-[1.05]">
            Validate Performance.
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
              Monitor. Analyze. Improve.
            </span>
          </h1>

          <p className="mt-8 max-w-3xl mx-auto text-lg md:text-xl leading-8 text-slate-300">
            A unified platform for orchestrating performance tests, validating user flows,
            collecting real-time metrics, and analyzing historical results across modern web applications.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
           
          </div>
        </div>
      </section>

      <section
        id="features"
        className="relative min-h-screen px-6 py-24 bg-black/40 backdrop-blur-xl"
      >
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mb-16">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
              Platform Overview
            </p>
            <h2 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight text-white">
              Built for scalable and observable performance validation
            </h2>
            <p className="mt-5 text-lg leading-8 text-slate-400">
              The platform centralizes test orchestration, validation, load generation,
              monitoring, and analysis into a unified environment.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 mb-28">
            <FeatureCard
              icon={<PlayCircle size={22} />}
              title="Automated Test Execution"
              desc="Launch performance campaigns directly from the interface without manual setup."
            />

            <FeatureCard
              icon={<ShieldCheck size={22} />}
              title="Selenium Validation"
              desc="Ensure application flows are working before executing performance tests."
            />

            <FeatureCard
              icon={<Gauge size={22} />}
              title="Multiple Test Types"
              desc="Run Load, Stress, Soak, and Ramp-Up tests based on your scenario needs."
            />

            <FeatureCard
              icon={<Layers3 size={22} />}
              title="Distributed Load"
              desc="Simulate high traffic using Locust master-worker architecture."
            />

            <FeatureCard
              icon={<BarChart3 size={22} />}
              title="Real-Time Monitoring"
              desc="Track latency, errors, throughput, CPU and memory usage live."
            />

            <FeatureCard
              icon={<Database size={22} />}
              title="Persistent Results"
              desc="Store and compare historical results for deeper performance analysis."
            />
          </div>

          <div id="documentation" className="max-w-3xl mb-12">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
              Documentation
            </p>
            <h2 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight text-white">
              Documentation & Usage
            </h2>
            <p className="mt-5 text-lg leading-8 text-slate-400">
              Understand how the platform works, its architecture, and how to execute
              performance testing scenarios efficiently.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <DocCard title="Platform Objective">
              <p>
                The platform centralizes test orchestration, monitoring, and analysis
                into a single system, eliminating the need for fragmented tools.
              </p>
              <p>
                This improves automation, consistency, and reproducibility of performance tests.
              </p>
            </DocCard>

            <DocCard title="Supported Test Types">
              <ul className="space-y-3">
                <li>
                  <span className="text-white font-semibold">Load:</span> expected traffic behavior
                </li>
                <li>
                  <span className="text-white font-semibold">Stress:</span> system breaking limits
                </li>
                <li>
                  <span className="text-white font-semibold">Soak:</span> long-term stability
                </li>
                <li>
                  <span className="text-white font-semibold">Ramp-Up:</span> progressive scaling
                </li>
              </ul>
            </DocCard>

            <DocCard title="Architecture Overview">
              <p>
                The system combines a React frontend, FastAPI backend, Locust for load testing,
                Prometheus and Grafana for monitoring, and PostgreSQL for persistence.
              </p>
            </DocCard>

            <DocCard title="How to Use">
              <ol className="space-y-3 list-decimal list-inside">
                <li>Create a scenario</li>
                <li>Select the test type</li>
                <li>Configure users, duration, and ramp-up</li>
                <li>Add the Selenium validation script</li>
                <li>Run the test</li>
                <li>Monitor and analyze results</li>
              </ol>
            </DocCard>
          </div>

          <div className="mt-20 rounded-3xl border border-white/10 bg-black/40 backdrop-blur-xl p-8 md:p-10 shadow-lg shadow-black/30">
            <div className="flex items-start gap-4">
              <div className="mt-1 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-500/20 bg-blue-500/10 text-blue-400">
                <Activity size={22} />
              </div>

              <div>
                <h3 className="text-2xl font-semibold text-white">
                  Why this platform matters
                </h3>
                <p className="mt-4 text-slate-400 leading-8">
                  This platform unifies validation, load testing, monitoring, and analysis
                  into one automated workflow, making performance testing more efficient,
                  scalable, and reproducible.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

const FeatureCard = ({
  title,
  desc,
  icon,
}: {
  title: string;
  desc: string;
  icon: React.ReactNode;
}) => (
  <div className="group rounded-2xl border border-white/10 bg-black/40 backdrop-blur-xl p-7 transition-all duration-300 hover:border-blue-500/40 hover:bg-black/60 hover:-translate-y-1 shadow-lg shadow-black/30">
    <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-blue-400 group-hover:bg-blue-500/20 transition">
      {icon}
    </div>

    <h3 className="text-xl font-semibold text-white mb-3 group-hover:text-blue-300 transition-colors">
      {title}
    </h3>

    <p className="text-slate-400 text-sm leading-7">
      {desc}
    </p>
  </div>
);

const DocCard = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="rounded-2xl border border-white/10 bg-black/40 backdrop-blur-xl p-8 shadow-lg shadow-black/30">
    <h3 className="text-xl font-semibold text-white mb-4">{title}</h3>
    <div className="space-y-4 text-sm leading-7 text-slate-400">
      {children}
    </div>
  </div>
);