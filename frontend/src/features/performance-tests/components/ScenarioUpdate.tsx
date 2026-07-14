import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ScenarioApi } from "../api/scenarioApi";
import { scenarioSchema } from "../schema/ScenarioSchema";
import { IScenarioCreate } from "../types/IScenario";
import { Save, AlertCircle, Globe, Zap, Clock, Users, X } from "lucide-react";

interface ScenarioUpdateProps {
  initialData: any;
  onSuccess: () => void;
  onCancel: () => void;
}

const ScenarioUpdate = ({ initialData, onSuccess, onCancel }: ScenarioUpdateProps) => {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<IScenarioCreate>({
    resolver: zodResolver(scenarioSchema),
    defaultValues: {
      name: "",
      description: "",
      request_name: "",
      target_url: "",
      method: "GET",
      headers: "",
      query_params: "",
      body: "",
      import_source: "postman",
      test_type: "LOAD",
      users_count: 10,
      duration_seconds: 3600,
      ramp_up_rate: 0,
      max_users: 10,
      step_increment: 1,
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        ...initialData,
        request_name: initialData.request_name ?? "",
        method: initialData.method ?? "GET",
        headers: initialData.headers ?? "",
        query_params: initialData.query_params ?? "",
        body: initialData.body ?? "",
        import_source: initialData.import_source ?? "postman",
        duration_seconds: initialData.duration_seconds ?? 3600,
        max_users: initialData.max_users ?? null,
        step_increment: initialData.step_increment ?? null,
        description: initialData.description ?? "",
      });
    }
  }, [initialData, reset]);

  const selectedTestType = watch("test_type");
  const durationInHours = (watch("duration_seconds") || 0) / 3600;

  const onSubmit = async (data: IScenarioCreate) => {
    try {
      if (!initialData?.id) {
        throw new Error("Missing Scenario ID");
      }

      const payload = {
        ...data,
        duration_seconds: Number(data.duration_seconds),
        method: data.method || "GET",
        import_source: data.import_source || "postman",
        max_users: data.test_type === "RAMP_UP" ? data.max_users ?? null : null,
        step_increment: data.test_type === "RAMP_UP" ? data.step_increment ?? null : null,
      };

      await ScenarioApi.UpdateScenario(initialData.id, payload);
      onSuccess();
    } catch (err: any) {
      alert(err.message || "Failed to update scenario");
    }
  };

  return (
    <div className="w-full max-w-5xl mt-[30px] pb-12">
      <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-blue-400">
            Scenario Editor
          </p>

          <div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white">
              Update <span className="text-blue-500">Scenario</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm md:text-base text-slate-400 leading-7">
              Modify the configuration and testing parameters for{" "}
              <span className="text-white font-medium">{initialData?.name}</span>.
            </p>
          </div>
        </div>

        <button
          onClick={onCancel}
          className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-black/40 text-slate-400 transition-all hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400"
        >
          <X size={20} />
        </button>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-[2rem] border border-white/10 bg-black/40 p-6 md:p-8 lg:p-10 shadow-2xl shadow-black/30 space-y-10"
      >
        {/* SECTION 1: IDENTITY */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-blue-500/20 bg-blue-500/10 text-blue-400">
              <Globe size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-wide text-white">
                Target Identity
              </h2>
              <p className="text-sm text-slate-500">
                Update the scenario name and target endpoint.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2.5">
              <label className="ml-1 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
                Scenario Name
              </label>
              <input
                {...register("name")}
                className={`w-full rounded-2xl border bg-black/40 px-5 py-4 text-white placeholder:text-slate-600 transition-all outline-none focus:ring-2 focus:ring-blue-500/20 ${
                  errors.name
                    ? "border-red-500/50 focus:border-red-500/50"
                    : "border-white/10 focus:border-blue-500/50"
                }`}
                placeholder="e.g., API Load Test"
              />
              {errors.name && (
                <p className="ml-1 text-[11px] italic text-red-400 flex items-center gap-1">
                  <AlertCircle size={11} />
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-2.5">
              <label className="ml-1 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
                Target URL
              </label>
              <input
                {...register("target_url")}
                className={`w-full rounded-2xl border bg-black/40 px-5 py-4 text-white placeholder:text-slate-600 transition-all outline-none focus:ring-2 focus:ring-blue-500/20 ${
                  errors.target_url
                    ? "border-red-500/50 focus:border-red-500/50"
                    : "border-white/10 focus:border-blue-500/50"
                }`}
                placeholder="https://api.myapp.com"
              />
              {errors.target_url && (
                <p className="ml-1 text-[11px] italic text-red-400">
                  {errors.target_url.message}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* SECTION 2: REQUEST DETAILS */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-blue-500/20 bg-blue-500/10 text-blue-400">
              <Globe size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-wide text-white">
                Request Details
              </h2>
              <p className="text-sm text-slate-500">
                Review and update the imported HTTP request configuration.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2.5">
              <label className="ml-1 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
                Request Name
              </label>
              <input
                {...register("request_name")}
                className="w-full rounded-2xl border border-white/10 bg-black/40 px-5 py-4 text-white placeholder:text-slate-600 transition-all outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
                placeholder="Imported request name"
              />
            </div>

            <div className="space-y-2.5">
              <label className="ml-1 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
                HTTP Method
              </label>
              <input
                {...register("method")}
                className={`w-full rounded-2xl border bg-black/40 px-5 py-4 text-white placeholder:text-slate-600 transition-all outline-none focus:ring-2 focus:ring-blue-500/20 ${
                  errors.method
                    ? "border-red-500/50 focus:border-red-500/50"
                    : "border-white/10 focus:border-blue-500/50"
                }`}
                placeholder="GET / POST / PUT / DELETE"
              />
              {errors.method && (
                <p className="ml-1 text-[11px] italic text-red-400">
                  {errors.method.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="ml-1 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
              Headers
            </label>
            <textarea
              {...register("headers")}
              rows={4}
              placeholder='{"Content-Type":"application/json"}'
              className="w-full resize-none rounded-2xl border border-white/10 bg-black/40 px-5 py-4 text-white placeholder:text-slate-600 transition-all outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="space-y-2.5">
            <label className="ml-1 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
              Query Params
            </label>
            <textarea
              {...register("query_params")}
              rows={3}
              placeholder='{"page":"1","limit":"10"}'
              className="w-full resize-none rounded-2xl border border-white/10 bg-black/40 px-5 py-4 text-white placeholder:text-slate-600 transition-all outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="space-y-2.5">
            <label className="ml-1 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
              Body
            </label>
            <textarea
              {...register("body")}
              rows={6}
              placeholder='{"name":"test"}'
              className="w-full resize-none rounded-2xl border border-white/10 bg-black/40 px-5 py-4 text-white placeholder:text-slate-600 transition-all outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </section>

        {/* SECTION 2: TECHNICAL PARAMETERS */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-blue-500/20 bg-blue-500/10 text-blue-400">
              <Zap size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-wide text-white">
                Load Dynamics
              </h2>
              <p className="text-sm text-slate-500">
                Adjust the test mode and execution parameters.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-black/40 p-5 shadow-lg shadow-black/20">
              <label className="mb-3 block text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
                Test Type
              </label>
              <select
                {...register("test_type")}
                className="w-full bg-transparent text-base font-semibold text-blue-400 outline-none cursor-pointer"
              >
                <option value="LOAD">LOAD</option>
                <option value="STRESS">STRESS</option>
                <option value="SOAK">SOAK</option>
                <option value="RAMP_UP">RAMP_UP</option>
              </select>
            </div>

            {selectedTestType === "LOAD" && (
              <>
                <MetricCard label="Peak Users" icon={<Users size={16} className="text-slate-400" />}>
                  <input
                    type="number"
                    {...register("users_count", { valueAsNumber: true })}
                    className="w-full bg-transparent text-2xl font-bold text-white outline-none"
                  />
                  {errors.users_count && (
                    <p className="mt-2 text-[11px] italic text-red-400">
                      {errors.users_count.message}
                    </p>
                  )}
                </MetricCard>

                <MetricCard label="Duration (h)" icon={<Clock size={16} className="text-slate-400" />}>
                  <input
                    type="number"
                    step="0.1"
                    value={durationInHours}
                    onChange={(e) =>
                      setValue("duration_seconds", Number(e.target.value) * 3600, {
                        shouldValidate: true,
                        shouldDirty: true,
                      })
                    }
                    className="w-full bg-transparent text-2xl font-bold text-white outline-none"
                  />
                  {errors.duration_seconds && (
                    <p className="mt-2 text-[11px] italic text-red-400">
                      {errors.duration_seconds.message}
                    </p>
                  )}
                </MetricCard>

                <MetricCard label="Ramp Up Rate(S)">
                  <input
                    type="number"
                    {...register("ramp_up_rate", { valueAsNumber: true })}
                    className="w-full bg-transparent text-2xl font-bold text-white outline-none"
                  />
                  {errors.ramp_up_rate && (
                    <p className="mt-2 text-[11px] italic text-red-400">
                      {errors.ramp_up_rate.message}
                    </p>
                  )}
                </MetricCard>
              </>
            )}

            {selectedTestType === "SOAK" && (
              <>
                <MetricCard label="Users Count" icon={<Users size={16} className="text-slate-400" />}>
                  <input
                    type="number"
                    {...register("users_count", { valueAsNumber: true })}
                    className="w-full bg-transparent text-2xl font-bold text-white outline-none"
                  />
                  {errors.users_count && (
                    <p className="mt-2 text-[11px] italic text-red-400">
                      {errors.users_count.message}
                    </p>
                  )}
                </MetricCard>

                <MetricCard label="Duration (h)" icon={<Clock size={16} className="text-slate-400" />}>
                  <input
                    type="number"
                    step="0.1"
                    value={durationInHours}
                    onChange={(e) =>
                      setValue("duration_seconds", Number(e.target.value) * 3600, {
                        shouldValidate: true,
                        shouldDirty: true,
                      })
                    }
                    className="w-full bg-transparent text-2xl font-bold text-white outline-none"
                  />
                  {errors.duration_seconds && (
                    <p className="mt-2 text-[11px] italic text-red-400">
                      {errors.duration_seconds.message}
                    </p>
                  )}
                </MetricCard>

                <MetricCard label="Ramp Up Rate(S)">
                  <input
                    type="number"
                    {...register("ramp_up_rate", { valueAsNumber: true })}
                    className="w-full bg-transparent text-2xl font-bold text-white outline-none"
                  />
                  {errors.ramp_up_rate && (
                    <p className="mt-2 text-[11px] italic text-red-400">
                      {errors.ramp_up_rate.message}
                    </p>
                  )}
                </MetricCard>
              </>
            )}

            {selectedTestType === "RAMP_UP" && (
              <>
                <MetricCard label="Initial / Target Users" icon={<Users size={16} className="text-slate-400" />}>
                  <input
                    type="number"
                    {...register("users_count", { valueAsNumber: true })}
                    className="w-full bg-transparent text-2xl font-bold text-white outline-none"
                  />
                  {errors.users_count && (
                    <p className="mt-2 text-[11px] italic text-red-400">
                      {errors.users_count.message}
                    </p>
                  )}
                </MetricCard>

                <MetricCard label="Max Users">
                  <input
                    type="number"
                    {...register("max_users", { valueAsNumber: true })}
                    className="w-full bg-transparent text-2xl font-bold text-white outline-none"
                  />
                  {errors.max_users && (
                    <p className="mt-2 text-[11px] italic text-red-400">
                      {errors.max_users.message}
                    </p>
                  )}
                </MetricCard>

                <MetricCard label="Step Increment">
                  <input
                    type="number"
                    {...register("step_increment", { valueAsNumber: true })}
                    className="w-full bg-transparent text-2xl font-bold text-white outline-none"
                  />
                  {errors.step_increment && (
                    <p className="mt-2 text-[11px] italic text-red-400">
                      {errors.step_increment.message}
                    </p>
                  )}
                </MetricCard>

                <MetricCard label="Duration (h)" icon={<Clock size={16} className="text-slate-400" />}>
                  <input
                    type="number"
                    step="0.1"
                    value={durationInHours}
                    onChange={(e) =>
                      setValue("duration_seconds", Number(e.target.value) * 3600, {
                        shouldValidate: true,
                        shouldDirty: true,
                      })
                    }
                    className="w-full bg-transparent text-2xl font-bold text-white outline-none"
                  />
                  {errors.duration_seconds && (
                    <p className="mt-2 text-[11px] italic text-red-400">
                      {errors.duration_seconds.message}
                    </p>
                  )}
                </MetricCard>

                <MetricCard label="Ramp Up Rate(S)">
                  <input
                    type="number"
                    {...register("ramp_up_rate", { valueAsNumber: true })}
                    className="w-full bg-transparent text-2xl font-bold text-white outline-none"
                  />
                  {errors.ramp_up_rate && (
                    <p className="mt-2 text-[11px] italic text-red-400">
                      {errors.ramp_up_rate.message}
                    </p>
                  )}
                </MetricCard>
              </>
            )}

            {selectedTestType === "STRESS" && (
              <>
                <MetricCard label="Users Count" icon={<Users size={16} className="text-slate-400" />}>
                  <input
                    type="number"
                    {...register("users_count", { valueAsNumber: true })}
                    className="w-full bg-transparent text-2xl font-bold text-white outline-none"
                  />
                  {errors.users_count && (
                    <p className="mt-2 text-[11px] italic text-red-400">
                      {errors.users_count.message}
                    </p>
                  )}
                </MetricCard>

                <MetricCard label="Max Users">
                  <input
                    type="number"
                    {...register("max_users", { valueAsNumber: true })}
                    className="w-full bg-transparent text-2xl font-bold text-white outline-none"
                  />
                  {errors.max_users && (
                    <p className="mt-2 text-[11px] italic text-red-400">
                      {errors.max_users.message}
                    </p>
                  )}
                </MetricCard>

                <MetricCard label="Duration (h)" icon={<Clock size={16} className="text-slate-400" />}>
                  <input
                    type="number"
                    step="0.1"
                    value={durationInHours}
                    onChange={(e) =>
                      setValue("duration_seconds", Number(e.target.value) * 3600, {
                        shouldValidate: true,
                        shouldDirty: true,
                      })
                    }
                    className="w-full bg-transparent text-2xl font-bold text-white outline-none"
                  />
                  {errors.duration_seconds && (
                    <p className="mt-2 text-[11px] italic text-red-400">
                      {errors.duration_seconds.message}
                    </p>
                  )}
                </MetricCard>

                <MetricCard label="Ramp Up Rate(S)">
                  <input
                    type="number"
                    {...register("ramp_up_rate", { valueAsNumber: true })}
                    className="w-full bg-transparent text-2xl font-bold text-white outline-none"
                  />
                  {errors.ramp_up_rate && (
                    <p className="mt-2 text-[11px] italic text-red-400">
                      {errors.ramp_up_rate.message}
                    </p>
                  )}
                </MetricCard>
              </>
            )}
          </div>
        </section>

        {/* SECTION 3: DESCRIPTION */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-blue-500/20 bg-blue-500/10 text-blue-400">
              <AlertCircle size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-wide text-white">
                Description
              </h2>
              <p className="text-sm text-slate-500">
                Update optional validation notes or Selenium steps.
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="ml-1 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
              Scenario  Description
            </label>
            <textarea
              {...register("description")}
              rows={6}
              placeholder="Optional validation notes or Selenium steps..."
              className={`w-full resize-none rounded-2xl border bg-black/40 px-5 py-4 text-white placeholder:text-slate-600 transition-all outline-none focus:ring-2 focus:ring-blue-500/20 ${
                errors.description
                  ? "border-red-500/50 focus:border-red-500/50"
                  : "border-white/10 focus:border-blue-500/50"
              }`}
            />
            {errors.description && (
              <p className="ml-1 text-[11px] italic text-red-400">
                {errors.description.message}
              </p>
            )}
          </div>
        </section>

        {/* Footer Actions */}
        <div className="flex flex-col-reverse gap-4 pt-2 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl border border-white/10 bg-black/40 text-slate-400 hover:text-white hover:border-white/20 transition-all font-semibold"
          >
            Discard Changes
          </button>

          <button
            disabled={isSubmitting}
            className="group flex w-full cursor-pointer items-center justify-center gap-3 rounded-2xl bg-blue-600 px-8 py-4 text-sm font-bold uppercase tracking-[0.18em] text-white shadow-lg shadow-blue-900/30 transition-all hover:bg-blue-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {isSubmitting ? (
              <span className="animate-pulse">Syncing...</span>
            ) : (
              <>
                <Save size={18} />
                Update Scenario
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

const MetricCard = ({
  label,
  icon,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) => (
  <div className="rounded-2xl border border-white/10 bg-black/40 p-5 shadow-lg shadow-black/20">
    <label className="mb-3 block text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
      {label}
    </label>
    <div className="flex items-center gap-2">
      {icon}
      <div className="w-full">{children}</div>
    </div>
  </div>
);

export default ScenarioUpdate;