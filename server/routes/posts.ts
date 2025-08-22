import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { db } from '../db'
import { posts } from '../db/schema'
import { CreatePostSchema } from '../../domain/post'
import { eq } from 'drizzle-orm'
import logger from '../../shared/logger'

const app = new Hono()

app.get('/', async (c) => {
  try {
    logger.info('[POSTS] GET request received')
    const allPosts = await db.select().from(posts)
    logger.info(`[POSTS] Found ${allPosts.length} posts`)
    logger.debug('[POSTS] Posts data:', allPosts)
    return c.json(allPosts)
  } catch (error) {
    logger.error('[POSTS] Error fetching posts:', error)
    return c.json({ error: 'Failed to fetch posts' }, 500)
  }
})

app.post('/', zValidator('json', CreatePostSchema), async (c) => {
  try {
    logger.info('[POSTS] POST request received')
    const data = c.req.valid('json')
    logger.debug('[POSTS] Request data:', data)
    
    const [newPost] = await db.insert(posts).values({
      title: data.title,
      content: data.content,
      createdAt: new Date().toISOString(),
    }).returning()
    
    logger.info('[POSTS] Post created successfully:', newPost.id)
    return c.json(newPost)
  } catch (error) {
    logger.error('[POSTS] Error creating post:', error)
    return c.json({ error: 'Failed to create post' }, 500)
  }
})

export default app