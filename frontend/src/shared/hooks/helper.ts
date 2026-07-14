export const getAuthHeader = (): Record<string, string> => {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };


  const rawToken = localStorage.getItem("token");
  
  console.log("🔍 [Debug] Raw Token from Storage:", rawToken);

  if (!rawToken || rawToken === "null" || rawToken === "undefined") {
    console.warn("⚠️ [Auth] No token found! Request will likely fail with 401.");
   
    return headers;
  }

  try {
   
    const cleanToken = JSON.parse(rawToken);
    headers["Authorization"] = `Bearer ${cleanToken}`;
 
  } catch (e) {
  
    headers["Authorization"] = `Bearer ${rawToken}`;
    console.log("ℹ️ [Auth] Header set with raw token (fallback).");
  }

  return headers;
};