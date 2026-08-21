export interface Author {
  id: string
  name: string
  createdAt: string
  publishedViewsCount: number
}

export interface AuthorResponse {
  author: Author
}
