import type { Category } from './category'

export type SideType = 'SIDE' | 'COUNTERPART'
export type SourceType = 'LINK' | 'YOUTUBE' | 'DOCUMENT'
export type ReactionType = 'LIKE' | 'DISLIKE'
export type ViewStatus = 'PUBLISHED' | 'UNPUBLISHED'
export type ViewSort = 'recent' | 'likes' | 'dislikes'

export interface Source {
  id: string
  type: SourceType
  url: string
  label: string | null
  createdAt: string
}

export interface ViewSide {
  id: string
  politicalViewId: string
  type: SideType
  title: string
  description: string
  sources: Source[]
  likeCount: number
  dislikeCount: number
  myReaction: ReactionType | null
}

export interface Hashtag {
  id: string
  name: string
}

export interface ViewAuthor {
  id: string
  name: string
}

export interface PoliticalView {
  id: string
  categoryId: string
  category: Category
  authorId: string
  author: ViewAuthor
  status: ViewStatus
  createdAt: string
  updatedAt: string
  sides: ViewSide[]
  hashtags: Hashtag[]
  _count: { threads: number }
  totalLikes: number
  totalDislikes: number
  isFavorite: boolean
}

export interface ListViewsParams {
  category?: string
  hashtag?: string
  sort?: ViewSort
  page?: number
  limit?: number
  autorId?: string
  autor?: 'me'
}

export interface ListViewsResponse {
  total: number
  page: number
  limit: number
  views: PoliticalView[]
}

export interface ViewDetailResponse {
  view: PoliticalView
}

export interface ReactionResult {
  likeCount: number
  dislikeCount: number
  myReaction: ReactionType | null
}

export interface SearchViewSide {
  type: SideType
  title: string
}

export interface SearchViewResult {
  id: string
  categoryId: string
  authorId: string
  status: ViewStatus
  createdAt: string
  updatedAt: string
  category: Category
  author: ViewAuthor
  sides: SearchViewSide[]
}

export interface SearchResponse {
  views: SearchViewResult[]
  categories: Category[]
  hashtags: Hashtag[]
  authors: ViewAuthor[]
}

export interface CreateSourceInput {
  type: SourceType
  url: string
  label?: string
}

export interface CreateSideInput {
  title: string
  description: string
  sources: CreateSourceInput[]
}

export interface CreateViewInput {
  categoryId: string
  side: CreateSideInput
  counterpart: CreateSideInput
  hashtags?: string[]
}

export type UpdateViewInput = CreateViewInput
