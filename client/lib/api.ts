import { hc } from 'hono/client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { ApiType } from '../../server/api'
import type { CreatePost, Post } from '../../domain/post'

export const apiClient = hc<ApiType>('/')

export const queryKeys = {
  posts: ['posts'] as const,
  post: (id: number) => ['posts', id] as const,
} as const

export const posts = {
  useGetAll: () => 
    useQuery({
      queryKey: queryKeys.posts,
      queryFn: async () => {
        const res = await apiClient.api.posts.$get()
        if (!res.ok) throw new Error('Failed to fetch posts')
        return res.json() as Promise<Post[]>
      }
    }),

  useCreate: () => {
    const queryClient = useQueryClient()
    return useMutation({
      mutationFn: async (data: CreatePost) => {
        const res = await apiClient.api.posts.$post({ json: data })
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

export const jobs = {
  useEnqueueButtonMessage: () => 
    useMutation({
      mutationFn: async (data: { message: string }) => {
        const res = await apiClient.api.jobs['button-message'].$post({ json: data })
        if (!res.ok) throw new Error('Failed to enqueue message')
        return res.json()
      }
    })
}

export const api = {
  posts,
  jobs,
}
