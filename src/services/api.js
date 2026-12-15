const TRANSACTIONS_API = "/api/transactions";
const AUTH_API = "/api/auth";

const handleResponse = async (response) => {
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      payload.message || `Request failed with status ${response.status}`
    );
    error.status = response.status;
    throw error;
  }

  return payload;
};

const apiFetch = (url, options = {}) =>
  fetch(url, {
    credentials: "include",
    ...options,
  });

// Authentication APIs
export const registerUser = async (userData) => {
  const response = await apiFetch(`${AUTH_API}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });
  return handleResponse(response);
};

export const loginUser = async (credentials) => {
  const response = await apiFetch(`${AUTH_API}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  return handleResponse(response);
};

export const logoutUser = async () => {
  const response = await apiFetch(`${AUTH_API}/logout`, {
    method: "POST",
  });
  return handleResponse(response);
};

export const fetchCurrentUser = async () => {
  const response = await apiFetch(`${AUTH_API}/me`);
  const result = await handleResponse(response);
  return result.user;
};

// Transaction APIs
export const fetchTransactions = async () => {
  const response = await apiFetch(TRANSACTIONS_API);
  const result = await handleResponse(response);
  return result.data || [];
};

export const createTransaction = async (transactionData) => {
  const response = await apiFetch(TRANSACTIONS_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(transactionData),
  });
  const result = await handleResponse(response);
  return result.data;
};

export const updateTransaction = async (id, transactionData) => {
  const response = await apiFetch(`${TRANSACTIONS_API}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(transactionData),
  });
  const result = await handleResponse(response);
  return result.data;
};

export const deleteTransaction = async (id) => {
  const response = await apiFetch(`${TRANSACTIONS_API}/${id}`, {
    method: "DELETE",
  });
  const result = await handleResponse(response);
  return result.data;
};
