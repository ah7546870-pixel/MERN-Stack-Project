const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api/users";

export async function uploadUserFile(userId, file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${API_BASE_URL.replace(/\/$/, "")}/${encodeURIComponent(userId.trim())}/upload`,
    {
      method: "POST",
      body: formData,
    },
  );
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Upload failed (${response.status}).`);
  }

  return data;
}
