export type User = {
  id: string
  name: string
  email: string
  role: "admin" | "sale" | "cashier"
}

export type LoginCredentials = {
  email: string
  password: string
}

export type AuthSession = {
  accessToken: string
  user: User
}
