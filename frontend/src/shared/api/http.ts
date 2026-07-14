const BASE_URL = "http://localhost:8000";

function getAuthToken() {
  try {
    const token = localStorage.getItem("token");
    
    return token ? JSON.parse(token) : null;
  } catch {
    return null;
  }
 
}
function logoutAndRedirect() {
  localStorage.removeItem("token");
  window.location.href = "/login";
}

async function request(endpoint: string, options: RequestInit = {}) {
  const token = getAuthToken();

  const headers: Record<string, string> = {
  "Content-Type": "application/json",
  ...(options.headers as Record<string, string> || {}),
};

if (token) {
  headers["Authorization"] = `Bearer ${token}`;
}

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });
   if (response.status === 401) {
    logoutAndRedirect();
    throw new Error("Session expired. Please login again.");
  }


  if (!response.ok) {
    let errorMessage = "Request failed";
     

    try {
      const error = await response.json();
      errorMessage = error.detail || errorMessage;

    } catch {
      // ignore JSON parse errors
    }

    throw new Error(errorMessage);
  }

  try {
    return await response.json();
  } catch {
    return null;
  }
}

export const http = {
  get: (endpoint: string) =>
    request(endpoint, { method: "GET" }),

  post: (endpoint: string, body?: any) =>
    request(endpoint, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    }),

  patch: (endpoint: string, body?: any) =>
    request(endpoint, {
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
    }),

  delete: (endpoint: string) =>
    request(endpoint, { method: "DELETE" }),
};