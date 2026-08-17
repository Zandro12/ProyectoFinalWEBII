import type { Category } from './category'
import type { PoliticalView, ViewStatus } from './view'
import type { User } from './user'

export interface ListAdminUsersParams {
  page?: number
  limit?: number
  search?: string
}

export interface ListAdminUsersResponse {
  total: number
  page: number
  limit: number
  users: User[]
}

export interface AdminUserResponse {
  user: User
}

export interface CreateCategoryInput {
  name: string
}

export interface AdminCategoryResponse {
  category: Category
}

export interface ListAdminCategoriesResponse {
  categories: Category[]
}

export interface ListAdminViewsParams {
  status?: ViewStatus
  page?: number
  limit?: number
}

export interface ListAdminViewsResponse {
  total: number
  page: number
  limit: number
  views: PoliticalView[]
}

export interface ViewStatusResponse {
  view: {
    id: string
    status: ViewStatus
  }
}
