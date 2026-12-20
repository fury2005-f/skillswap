import { useQuery } from "@tanstack/react-query";

export const api = async <T = any>(path: string, body?: unknown): Promise<T> => {
  const token = localStorage.getItem("token");
  const res = await fetch(`/api${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) {
    localStorage.removeItem("token");
    window.location.href = "/auth";
  }
  if (!res.ok) throw new Error(data.error || "Cannot reach the server. Is it running?");
  return data;
};

export const useMe = () => useQuery({ queryKey: ["me"], queryFn: () => api("/me") });

// Learner or mentor is only a view; the server applies the same rules in both
export type Mode = "learner" | "mentor";
export const getMode = (): Mode => (localStorage.getItem("mode") === "mentor" ? "mentor" : "learner");
export const homePath = () => (getMode() === "mentor" ? "/mentor" : "/learn");
export const switchMode = (mode: Mode) => {
  localStorage.setItem("mode", mode);
  window.location.href = mode === "mentor" ? "/mentor" : "/learn";
};
