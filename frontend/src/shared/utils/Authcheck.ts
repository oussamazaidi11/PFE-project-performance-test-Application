type TokenPayload = {
  sub: string;
  email: string;
  first_name: string;
  last_name: string;
  exp?: number;
};

const getStoredToken = (): string | null => {
  const rawToken = localStorage.getItem("token");

  if (!rawToken || rawToken === "null" || rawToken === "undefined") {
    return null;
  }

  try {
    return JSON.parse(rawToken);
  } catch {
    return rawToken;
  }
};

export const isAuthenticated = (): boolean => {
  const token = getStoredToken();
  return !!token;
};

export const getUserFromToken = () => {
  const rawToken = localStorage.getItem("token");
  console.log("rawToken:", rawToken);
  

  if (!rawToken || rawToken === "null" || rawToken === "undefined") {
     
    return null;
  }

  try {
    const token = JSON.parse(rawToken);
    console.log("parsed token:", token);

    const payloadBase64 = token.split(".")[1];
    const normalized = payloadBase64.replace(/-/g, "+").replace(/_/g, "/");
    const payloadJson = atob(normalized);

    console.log("decoded payload:", payloadJson);
   

    return JSON.parse(payloadJson);
  } catch (error) {
    console.error("decode error:", error);
    return null;
  }
  
};