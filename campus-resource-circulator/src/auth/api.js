export const API_BASE = "http://localhost:8080";

export async function getCsrfToken() {
  const response = await fetch(`${API_BASE}/api/auth/csrf`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Could not initialize security token");
  }

  return response.json();
}

export async function apiRequest(path, options = {}) {
  const method = (options.method || "GET").toUpperCase();

  const headers = {
    ...(options.headers || {}),
  };

  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    const csrf = await getCsrfToken();
    headers[csrf.headerName] = csrf.token;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    method,
    headers,
    credentials: "include",
  });

  return response;
}
export async function createBorrowRequest(resourceId) {
  return apiRequest(
    `/api/borrow-requests/${encodeURIComponent(resourceId)}`,
    {
      method: "POST",
    }
  );
}

export async function getSentRequests() {
  return apiRequest("/api/borrow-requests/sent");
}

export async function getReceivedRequests() {
  return apiRequest("/api/borrow-requests/received");
}

export async function updateBorrowRequestStatus(
  requestId,
  status
) {
  return apiRequest(
    `/api/borrow-requests/${encodeURIComponent(requestId)}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    }
  );
}