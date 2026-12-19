export async function api(path, method = "GET", body) {
  const response = await fetch(
    (import.meta.env.VITE_API_URL || "http://localhost:5000/api") + "/" + path,
    {
      method,
      headers: body ? { "Content-Type": "application/json" } : {},
      body: JSON.stringify(body),
    },
  );
  const data = await response.json();
  if (!response.ok) throw Error(data.error);
  return data;
}
