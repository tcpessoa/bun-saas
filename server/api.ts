import { Hono } from 'hono'
import { cors } from 'hono/cors'
import posts from './routes/posts'
import logger from '../shared/logger'
import { startScheduledJobs } from './jobs'

const app = new Hono()

startScheduledJobs().catch(error => {
  logger.error('Failed to start scheduled jobs:', error)
})

app.use('*', async (c, next) => {
  const start = Date.now()
  logger.info(`[API] ${c.req.method} ${c.req.url}`)
  
  await next()
  
  // Log response details
  const duration = Date.now() - start
  logger.info(`[API] ${c.req.method} ${c.req.url} - ${c.res.status} ${duration}ms`)
  
  // Log response body for debugging (only in development)
  if (process.env.NODE_ENV !== 'production') {
    try {
      const responseClone = c.res.clone()
      const responseBody = await responseClone.text()
      logger.debug(`[API] Response body: ${responseBody}`)
    } catch (error) {
      logger.warn('[API] Could not read response body:', error)
    }
  }
})

app.use('*', cors())

app.route('/api/posts', posts)

app.get('/', (c) => c.json({ message: 'API is working!' }))

export type ApiType = typeof app
export default app
