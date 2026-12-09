export interface Service {
  id: string;
  name: string;
  summary: string;
  deliverables: string[];
}

export interface InquiryInput {
  name: string;
  email: string;
  service: string;
  message: string;
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? "Something went wrong. Try again.");
  return body as T;
}

export const getServices = () => request<Service[]>("/api/services");

export const sendInquiry = (input: InquiryInput) =>
  request<{ id: number; message: string }>("/api/inquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
