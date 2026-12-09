export interface Service { id: string; name: string; summary: string; deliverables: string[] }
export interface Inquiry { id: number; name: string; email: string; service: string; message: string; status: string; createdAt: string }
export interface Project { id: number; name: string; client: string; description: string; status: string; dueDate: string; createdAt: string }
export interface Overview { totalInquiries: number; newInquiries: number; totalProjects: number; activeProjects: number; completedProjects: number }
export interface InquiryInput { name: string; email: string; service: string; message: string }
const tokenKey = "nabibia_admin_token";
export const getToken = () => sessionStorage.getItem(tokenKey) || "";
export const saveToken = (token: string) => sessionStorage.setItem(tokenKey, token);
export const clearToken = () => sessionStorage.removeItem(tokenKey);
async function request<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(url, { ...init, headers });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "The request could not be completed.");
  return body as T;
}
export const login = (token: string) => request<{ authenticated: boolean }>("/api/admin/login", { method: "POST", body: JSON.stringify({ token }) });
export const getOverview = () => request<Overview>("/api/admin/overview");
export const getInquiries = () => request<Inquiry[]>("/api/admin/inquiries");
export const updateInquiry = (id: number, status: string) => request<Inquiry>(`/api/admin/inquiries/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
export const getProjects = () => request<Project[]>("/api/admin/projects");
export const createProject = (project: Omit<Project, "id" | "createdAt">) => request<Project>("/api/admin/projects", { method: "POST", body: JSON.stringify(project) });
export const updateProject = (id: number, status: string) => request<Project>(`/api/admin/projects/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });

export const sendInquiry = (input: InquiryInput) => request<{ id: number; message: string }>("/api/inquiries", { method: "POST", body: JSON.stringify(input) });
