import { LoginFormData } from "../schema/LoginSchema";
import { ENV } from "@/app/config/env";

export type RegisterRequest = {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
};

export const authApi = {
  login: async (data: LoginFormData) => {
    const response = await fetch(`${ENV.API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Invalid credentials");
    }

    return response.json();
  },

  register: async (data: RegisterRequest) => {
    const response = await fetch(`${ENV.API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Registration failed");
    }

    return response.json();
  },

  loginWithGoogle: () => {
    window.location.href = `${ENV.API_URL}/auth/google/login`;
  },
};