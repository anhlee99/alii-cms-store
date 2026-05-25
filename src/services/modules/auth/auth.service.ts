import { apiClient } from "@/services/api-client"
import type { AuthSession, LoginCredentials, User } from "@/types/auth"

const fakeUser: User = {
  id: "usr_sale_001",
  name: "Alii Sale",
  email: "demo@alii.pos",
  role: "sale",
}

function shouldUseFakeApi() {
  return (
    !process.env.NEXT_PUBLIC_API_URL ||
    process.env.NEXT_PUBLIC_USE_FAKE_API !== "false"
  )
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function createFakeSession(credentials: LoginCredentials): AuthSession {
  const emailName = credentials.email.split("@")[0] || "pos"

  return {
    accessToken: `fake-jwt-${crypto.randomUUID()}`,
    user: {
      ...fakeUser,
      name: emailName
        .split(/[._-]/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ") || fakeUser.name,
      email: credentials.email,
    },
  }
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthSession> {
    if (shouldUseFakeApi()) {
      await wait(450)
      return createFakeSession(credentials)
    }

    const response = await apiClient.post<AuthSession>("/auth/login", credentials)
    return response.data
  },

  async getMe(): Promise<User> {
    if (shouldUseFakeApi()) {
      await wait(200)
      return fakeUser
    }

    const response = await apiClient.get<User>("/auth/me")
    return response.data
  },

  async logout(): Promise<void> {
    if (shouldUseFakeApi()) {
      await wait(150)
      return
    }

    await apiClient.post("/auth/logout")
  },
}
