import { userProfile } from "./mockData";
import * as api from "./api";

// Student sign-in uses the same mock/real switch as the rest of the app.
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

// Demo-only student account. Change it here while the backend is not connected.
export const demoStudentCredentials = {
  email: "aarav.sharma@example.com",
  password: "student123",
};

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const copy = (value) => JSON.parse(JSON.stringify(value));

export async function loginStudent({ email, password }) {
  if (!USE_MOCK) {
    const response = await api.studentLogin({ email, password });
    return response.data;
  }

  await delay(500);
  const normalized = String(email || "").trim().toLowerCase();
  if (normalized !== demoStudentCredentials.email || password !== demoStudentCredentials.password) {
    throw new Error("Invalid student email or password.");
  }

  return {
    ...copy(userProfile),
    id: "stu_1041",
    role: "student",
    lastLogin: new Date().toISOString(),
  };
}
