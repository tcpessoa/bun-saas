import { hc } from 'hono/client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { ApiType } from '../../server/api'
import type { CreatePost, Post } from '../../domain/post'

// Hono client
export const apiClient = hc<ApiType>('/api')

// Query keys - simple and predictable
export const queryKeys = {
  posts: ['posts'] as const,
  post: (id: number) => ['posts', id] as const,
} as const

// Posts API with React Query hooks
export const posts = {
  useGetAll: () => 
    useQuery({
      queryKey: queryKeys.posts,
      queryFn: async () => {
        const res = await apiClient.posts.$get()
        if (!res.ok) throw new Error('Failed to fetch posts')
        return res.json() as Promise<Post[]>
      }
    }),

  useCreate: () => {
    const queryClient = useQueryClient()
    return useMutation({
      mutationFn: async (data: CreatePost) => {
        const res = await apiClient.posts.$post({ json: data })
        if (!res.ok) throw new Error('Failed to create post')
        return res.json() as Promise<Post>
      },
      onSuccess: () => {
        // Invalidate and refetch posts
        queryClient.invalidateQueries({ queryKey: queryKeys.posts })
      }
    })
  }
}

// Organized API exports
export const api = {
  posts,
  // Future: users, comments, etc.
}