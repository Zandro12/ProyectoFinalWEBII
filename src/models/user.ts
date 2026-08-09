export type Role = 'USER' | 'SUPERADMIN'

export type UserStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED'

export interface User {
  id: string
  email: string
  name: string
  role: Role
  status: UserStatus
  createdAt: string
}
