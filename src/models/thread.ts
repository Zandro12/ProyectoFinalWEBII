export interface CommentUser {
  id: string
  name: string
}

// Las respuestas (replies) no traen su propio arreglo "replies": el API
// solo anida un nivel. Se modela aparte para que el tipo no mienta.
export interface CommentReply {
  id: string
  threadId: string
  userId: string
  parentId: string
  content: string
  createdAt: string
  user: CommentUser
}

export interface Comment {
  id: string
  threadId: string
  userId: string
  parentId: string | null
  content: string
  createdAt: string
  user: CommentUser
  replies: CommentReply[]
}

export interface Thread {
  id: string
  politicalViewId: string
  title: string | null
  createdAt: string
  comments: Comment[]
}

export interface CreateThreadInput {
  title?: string
  content: string
}

export interface CreateCommentInput {
  content: string
  parentId?: string
}
