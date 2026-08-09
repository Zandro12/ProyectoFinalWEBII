import { request } from './httpClient'
import type {
  ActivateResponse,
  LoginInput,
  LoginResponse,
  MeResponse,
  RegisterInput,
  RegisterResponse,
} from '../models'

function register(input: RegisterInput) {
  return request<RegisterResponse>('/auth/register', { method: 'POST', body: input })
}

function activate(token: string) {
  return request<ActivateResponse>(`/auth/activate/${token}`, { method: 'GET' })
}

function login(input: LoginInput) {
  return request<LoginResponse>('/auth/login', { method: 'POST', body: input })
}

function me(token: string) {
  return request<MeResponse>('/auth/me', { method: 'GET', token })
}

export const AuthService = { register, activate, login, me }
