const BASE_URL = "http://localhost:5000/api";

export const loginAdmin = async (data) => {
  const res = await fetch(`${BASE_URL}/admin/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = await res.json();

  if (!res.ok) {
    throw new Error(result.message || "Invalid email or password");
  }

  return result;
};

// check auth
export const checkAdminAuth = async () => {
  const res = await fetch(`${BASE_URL}/admin/check`, {
    method: "GET",
    credentials: "include", // IMPORTANT for cookie
  });

  const data = await res.json();

  if (!res.ok) throw new Error(data.message);

  return data;
};

// get property
export const getAllProperties = async () => {
  const res = await fetch(`${BASE_URL}/property`);

  const result = await res.json();
  console.log("propertys",result)

  if (!res.ok) {
    throw new Error(result.message || "Failed to fetch properties");
  }

  return result;
};

// create property
export const createProperty = async (data) => {
  const res = await fetch(`${BASE_URL}/property`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = await res.json();

  if (!res.ok) {
    throw new Error(result.message || "Failed to create property");
  }

  return result;
};