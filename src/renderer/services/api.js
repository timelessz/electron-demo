import { CRM_CONFIG } from "./config";

function joinUrl(baseUrl, endpoint) {
  if (endpoint.startsWith("/")) {
    return `${baseUrl}${endpoint}`;
  }
  return `${baseUrl}/${endpoint}`;
}

function pickToken(payload) {
  if (!payload || typeof payload !== "object") {
    return "";
  }
  return payload.token || payload.accessToken || payload?.data?.token || "";
}

function pickUser(payload, usernameFallback) {
  if (!payload || typeof payload !== "object") {
    return { username: usernameFallback };
  }
  return payload.user || payload?.data?.user || { username: usernameFallback };
}

export async function requestApi(endpoint, options = {}) {
  const { method = "GET", data, headers = {} } = options;
  const requestOptions = {
    url: joinUrl(CRM_CONFIG.apiBaseUrl, endpoint),
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: data,
    timeoutMs: CRM_CONFIG.timeoutMs,
  };

  if (window.electronAPI?.requestApi) {
    return window.electronAPI.requestApi(requestOptions);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), CRM_CONFIG.timeoutMs);
  try {
    const response = await fetch(requestOptions.url, {
      method: requestOptions.method,
      headers: requestOptions.headers,
      body: data ? JSON.stringify(data) : undefined,
      signal: controller.signal,
    });
    const contentType = response.headers.get("content-type") || "";
    const bodyText = contentType.includes("application/json")
      ? await response.json()
      : await response.text();
    return {
      ok: response.ok,
      status: response.status,
      data: bodyText,
    };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      error: String(error.message || error),
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

async function mockLogin({ username, password }) {
  await new Promise((resolve) => setTimeout(resolve, 300));
  if (!username || !password) {
    return { success: false, message: "Username and password are required." };
  }
  return {
    success: true,
    token: `mock_${Date.now()}`,
    user: { username },
  };
}

export async function loginApi(credentials) {
  if (CRM_CONFIG.useMockAuth) {
    return mockLogin(credentials);
  }

  const result = await requestApi(CRM_CONFIG.endpoints.login, {
    method: "POST",
    data: credentials,
  });

  if (!result.ok) {
    return {
      success: false,
      message: result.error || `Request failed (HTTP ${result.status})`,
    };
  }

  const token = pickToken(result.data);
  if (!token) {
    return {
      success: false,
      message: "No token found in API response. Please check response format.",
    };
  }

  return {
    success: true,
    token,
    user: pickUser(result.data, credentials.username),
  };
}
