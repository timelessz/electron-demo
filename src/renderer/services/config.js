export const CRM_CONFIG = Object.freeze({
  apiBaseUrl: "http://127.0.0.1:8080/api",
  timeoutMs: 10000,
  tokenStorageKey: "crm_token",
  userStorageKey: "crm_user",
  useMockAuth: false,
  endpoints: {
    login: "/auth/login",
  },
});
