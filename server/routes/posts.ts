import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { db } from '../db'
import { posts } from '../db/schema'
import { CreatePostSchema } from '../../domain/post'
import {createLogger} from '../../shared/logger'

const logger = createLogger({ namespace: 'posts' })

const app = new Hono()
.get('/', async (c) => {
  try {
    logger.info('GET request received')
    const allPosts = await db.select().from(posts)
    logger.info(`Found ${allPosts.length} posts`)
    logger.debug('Posts data:', allPosts)
    return c.json(allPosts)
  } catch (error) {
    logger.error('Error fetching posts:', error)
    return c.json({ error: 'Failed to fetch posts' }, 500)
  }
})
.post('/', zValidator('json', CreatePostSchema), async (c) => {
  try {
    logger.info('POST request received')
    const data = c.req.valid('json')
    logger.debug('Request data:', data)
    
    const [newPost] = await db.insert(posts).values({
      title: data.title,
      content: data.content,
      createdAt: new Date().toISOString(),
    }).returning()
    
    logger.info('Post created successfully:', newPost?.id ?? 'UNKNOWN_ID')
    return c.json(newPost)
  } catch (error) {
    logger.error('Error creating post:', error)
    return c.json({ error: 'Failed to create post' }, 500)
  }
})

export default app
