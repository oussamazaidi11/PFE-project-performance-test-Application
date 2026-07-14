import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useLocalStorage } from "@/shared/hooks/useLocalStorage";
import { ENV } from "@/app/config/env";

export const GoogleAuthSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
 const [, setToken] = useLocalStorage<string | null>("token", null);

  useEffect(() => {
    const token = searchParams.get("token");

    if (!token) {
      navigate("/login");
      return;
    }

    setToken(token);
    window.location.href = "/dashboard";
    
  }, [searchParams, setToken, navigate]);

  return <div className="text-white">Signing you in...</div>;
};