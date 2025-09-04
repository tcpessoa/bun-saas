import { Hono } from 'hono'
import { cors } from 'hono/cors'
import posts from './routes/posts'
import jobs from './routes/jobs'
import {createLogger} from '../shared/logger'

const logger = createLogger({ namespace: 'api' })

const app = new Hono()


app.use('*', async (c, next) => {
  const start = Date.now()
  await next()
  
  const duration = Date.now() - start
  logger.info(`${c.req.method} ${c.req.url} - ${c.res.status} ${duration}ms`)
  
  if (process.env.NODE_ENV !== 'production') {
    try {
      const responseClone = c.res.clone()
      const responseBody = await responseClone.text()
      logger.debug(`Response body: ${responseBody}`)
    } catch (error) {
      logger.warn('Could not read response body:', error)
    }
  }
})

app.use('*', cors())

const routes = app.route('/api/posts', posts)
.route('/api/jobs', jobs)

app.get('/', (c) => c.json({ message: 'API is working!' }))

export type ApiType = typeof routes
export default app
