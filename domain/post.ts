import { z } from 'zod'

export const CreatePostSchema = z.object({
  title: z.string().min(1),
  content: z.string(),
})

export const PostSchema = z.object({
  id: z.number(),
  title: z.string(),
  content: z.string(),
  createdAt: z.string(),
})

export type CreatePost = z.infer<typeof CreatePostSchema>
export type Post = z.infer<typeof PostSchema>