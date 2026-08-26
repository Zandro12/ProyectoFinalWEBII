import { request } from './httpClient'
import type { Comment, CreateCommentInput, CreateThreadInput, Thread } from '../models'

function list(viewId: string) {
  return request<{ threads: Thread[] }>(`/views/${viewId}/threads`, { method: 'GET' })
}

function create(viewId: string, input: CreateThreadInput, token: string) {
  return request<{ thread: Thread }>(`/views/${viewId}/threads`, {
    method: 'POST',
    body: input,
    token,
  })
}

function listComments(viewId: string, threadId: string) {
  return request<{ comments: Comment[] }>(`/views/${viewId}/threads/${threadId}/comments`, {
    method: 'GET',
  })
}

function createComment(
  viewId: string,
  threadId: string,
  input: CreateCommentInput,
  token: string,
) {
  return request<{ comment: Comment }>(`/views/${viewId}/threads/${threadId}/comments`, {
    method: 'POST',
    body: input,
    token,
  })
}

export const ThreadsService = { list, create, listComments, createComment }
