import type { LoginFailure } from "@/utilities/loginFeedback"

export type AuthUser = {
  id: string
  email: string
  fullName: string
  firstName: string
  lastName: string
  phone: string
  yearOfStudy: number | null
}

export type ResetPassword = (args: {
  password: string
  passwordConfirm: string
}) => Promise<void>

export type ForgotPassword = (args: { email: string }) => Promise<void>

export type Create = (args: {
  email: string
  fullName: string
  phone: string
  yearOfStudy: number
  password: string
}) => Promise<void>

export type Login = (args: {
  email: string
  password: string
}) => Promise<{ user: AuthUser } | { failure: LoginFailure }>

export type Logout = () => Promise<void>

export interface AuthContext {
  create: Create
  forgotPassword: ForgotPassword
  login: Login
  logout: Logout
  resetPassword: ResetPassword
  user: null | AuthUser
}
