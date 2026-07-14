import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Eye, EyeOff, UserPlus } from "lucide-react";


import { useLocalStorage } from "@/shared/hooks/useLocalStorage";
import { authApi } from "../api/authApi";
import { RegisterFormData, registerSchema } from "../schema/RegisterSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

export const RegisterForm = () => {
  const navigate = useNavigate();

  const [, setToken] = useLocalStorage<string | null>("token", null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      const payload = {
        email: data.email,
        password: data.password,
        first_name: data.firstName,
        last_name: data.lastName,
      };

      await authApi.register(payload);
      navigate("/login");
    } catch (err: any) {
      alert(err.message || "An error occurred during registration");
    }
  };

  const handleGoogleLogin = () => {
    authApi.loginWithGoogle();
  };

  const [visible, setVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);

  return (
    <div className="w-full max-w-md rounded-3xl border border-white/10 bg-black/40 p-8 shadow-2xl shadow-black/30 backdrop-blur-xl">
      <div className="mb-8 flex flex-col items-center text-center">
        <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-500/20 bg-blue-500/10 text-blue-400">
          <UserPlus size={24} />
        </div>

        <h2 className="text-3xl font-black tracking-tight text-white">
          Create Account
        </h2>

        <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
          Join the platform to create scenarios, launch tests, and monitor system performance.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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
            First Name
          </label>
          <input
            {...register("firstName")}
            placeholder="Enter your first name"
            className={`w-full rounded-2xl border bg-black/40 px-4 py-3.5 text-white placeholder:text-slate-600 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
              errors.firstName
                ? "border-red-500/50 focus:border-red-500/50"
                : "border-white/10 focus:border-blue-500/50"
            }`}
          />
          {errors.firstName && (
            <p className="ml-1 text-[11px] italic text-red-400">
              {errors.firstName.message}
            </p>
          )}
        </div>

        <div className="space-y-2.5">
          <label className="ml-1 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
            Last Name
          </label>
          <input
            {...register("lastName")}
            placeholder="Enter your last name"
            className={`w-full rounded-2xl border bg-black/40 px-4 py-3.5 text-white placeholder:text-slate-600 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
              errors.lastName
                ? "border-red-500/50 focus:border-red-500/50"
                : "border-white/10 focus:border-blue-500/50"
            }`}
          />
          {errors.lastName && (
            <p className="ml-1 text-[11px] italic text-red-400">
              {errors.lastName.message}
            </p>
          )}
        </div>

        <div className="space-y-2.5">
          <label className="ml-1 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
            Email Address
          </label>
          <input
            {...register("email")}
            type="email"
            placeholder="name@company.com"
            className={`w-full rounded-2xl border bg-black/40 px-4 py-3.5 text-white placeholder:text-slate-600 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
              errors.email
                ? "border-red-500/50 focus:border-red-500/50"
                : "border-white/10 focus:border-blue-500/50"
            }`}
          />
          {errors.email && (
            <p className="ml-1 text-[11px] italic text-red-400">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-2.5">
          <label className="ml-1 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
            Password
          </label>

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

        <div className="space-y-2.5">
          <label className="ml-1 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
            Confirm Password
          </label>

          <div className="relative">
            <input
              {...register("confirmPassword")}
              type={confirmVisible ? "text" : "password"}
              placeholder="••••••••"
              className={`w-full rounded-2xl border bg-black/40 px-4 py-3.5 pr-12 text-white placeholder:text-slate-600 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                errors.confirmPassword
                  ? "border-red-500/50 focus:border-red-500/50"
                  : "border-white/10 focus:border-blue-500/50"
              }`}
            />

            <button
              type="button"
              onClick={() => setConfirmVisible(!confirmVisible)}
              className="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-4 text-slate-400 transition-colors hover:text-white"
            >
              {confirmVisible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {errors.confirmPassword && (
            <p className="ml-1 text-[11px] italic text-red-400">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <button
          disabled={isSubmitting}
          type="submit"
          className="group relative w-full overflow-hidden rounded-2xl bg-blue-600 py-3.5 font-semibold text-white shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-500 hover:shadow-blue-500/30 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="relative z-10">
            {isSubmitting ? "Creating Account..." : "Register Now"}
          </span>
        </button>
      </form>

      <div className="mt-8 border-t border-white/10 pt-6 text-center">
        <p className="text-sm text-slate-500">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-white transition-colors hover:text-blue-400"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};