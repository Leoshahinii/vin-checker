const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export async function fetchVin(vin) {
  const response = await fetch(`${API_BASE_URL}/api/vin/${encodeURIComponent(vin)}`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Ndodhi një gabim gjatë kërkimit të VIN-it.");
  }

  return data;
}
