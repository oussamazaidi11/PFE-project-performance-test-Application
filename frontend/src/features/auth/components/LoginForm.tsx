import { useState } from "react";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, LoginFormData } from "../schema/LoginSchema";
import { useLocalStorage } from "@/shared/hooks/useLocalStorage";
import { useNavigate, Link } from "react-router-dom";
import { authApi } from "../api/authApi";


export const LoginForm = () => {
  const [visible, setVisible] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const navigate = useNavigate();

  const [, setToken] = useLocalStorage<string | null>("token", null);

  const onSubmit = async (data: LoginFormData) => {
    try {
      const result = await authApi.login(data);
      setToken(result.access_token);
      navigate("/dashboard");
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleGoogleLogin = () => {
    authApi.loginWithGoogle();
  
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-white/10 bg-black/40 p-8 shadow-2xl shadow-black/30 backdrop-blur-xl">
      <div className="mb-8 flex flex-col items-center text-center">
        <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-500/20 bg-blue-500/10 text-blue-400">
          <LogIn size={24} />
        </div>

        <h2 className="text-3xl font-black tracking-tight text-white">
          Welcome Back
        </h2>

        <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
          Sign in to access your dashboard, manage scenarios, and monitor performance tests.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full rounded-2xl border border-white/10 bg-white py-3.5 font-semibold text-black transition hover:bg-slate-100"
        >
          Continue with Google
        </button>

        <div className="text-center text-sm text-slate-500">or</div>

        <div className="space-y-2.5">
          <label className="ml-1 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
            Email Address
          </label>

          <div className="relative">
            <input
              {...register("email")}
              type="email"
              placeholder="oussama@dev.com"
              className={`w-full rounded-2xl border bg-black/40 px-4 py-3.5 text-white placeholder:text-slate-600 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                errors.email
                  ? "border-red-500/50 focus:border-red-500/50"
                  : "border-white/10 focus:border-blue-500/50"
              }`}
            />
          </div>

          {errors.email && (
            <p className="ml-1 text-[11px] italic text-red-400">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <label className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
              Password
            </label>
          </div>

          <div className="relative">
            <input
              {...register("password")}
              type={visible ? "text" : "password"}
              placeholder="••••••••"
              className={`w-full rounded-2xl border bg-black/40 px-4 py-3.5 pr-12 text-white placeholder:text-slate-600 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                errors.password
                  ? "border-red-500/50 focus:border-red-500/50"
                  : "border-white/10 focus:border-blue-500/50"
              }`}
            />

            <button
              type="button"
              onClick={() => setVisible(!visible)}
              className="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-4 text-slate-400 transition-colors hover:text-white"
            >
              {visible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {errors.password && (
            <p className="ml-1 text-[11px] italic text-red-400">
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          disabled={isSubmitting}
          type="submit"
          className="group relative w-full overflow-hidden rounded-2xl bg-blue-600 py-3.5 font-semibold text-white shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-500 hover:shadow-blue-500/30 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="relative z-10">
            {isSubmitting ? "Authenticating..." : "Login"}
          </span>
        </button>
      </form>

      <div className="mt-8 border-t border-white/10 pt-6 text-center">
        <p className="text-sm text-slate-500">
          New to the platform?{" "}
          <Link
            to="/register"
            className="font-semibold text-white transition-colors hover:text-blue-400"
          >
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
};