import type { User } from './user'

export interface RegisterInput {
  email: string
  password: string
  name: string
}

export interface RegisterResponse {
  user: User
  activationToken: string
}

export interface LoginInput {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  user: User
}

export interface ActivateResponse {
  user: User
}

export interface MeResponse {
  user: User
}
