import { bun as bunRuntimePlainjob, defineQueue, defineWorker } from 'plainjob'
import Database from 'bun:sqlite'
import { db } from '../db'
import { posts } from '../db/schema'
import { count } from 'drizzle-orm'
import { createLogger } from '../../shared/logger'
import { SQLITE_JOBS_DB_PATH } from 'shared/constants'

const logger = createLogger({ namespace: 'jobs' })

const customLogger = {
  debug: () => {}, // Silence debug messages, otherwise plainjob is too verbose
  log: logger.info,
  info: logger.info,
  warn: logger.warn, 
  error: logger.error
};

const connection = bunRuntimePlainjob(new Database(SQLITE_JOBS_DB_PATH, { strict: true }))
const queue = defineQueue({ connection, logger: customLogger })

const postCountWorker = defineWorker(
  'post-count',
  async (job) => {
    try {
      const result = await db.select({ count: count() }).from(posts)
      const totalPosts = result[0]?.count || 0
      
      logger.info(`Scheduled job ${job.id}: Total posts in database: ${totalPosts}`)
    } catch (error) {
      logger.error('Error fetching post count in job:', error)
      throw error
    }
  },
  { queue, logger: customLogger }
)

export const buttonMessageWorker = defineWorker(
  'button-message',
  async (job) => {
    try {
      const { message, timestamp } = JSON.parse(job.data) // TODO: it would be nice to have the message to be typesafe trpc and zod style
      
      logger.info(`Button job ${job.id}: Processing message "${message}" sent at ${new Date(timestamp).toISOString()}`)
      
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      logger.info(`Button job ${job.id}: Completed processing message "${message}"`)
    } catch (error) {
      logger.error('Error processing button message job:', error)
      throw error
    }
  },
  { queue, logger: customLogger }
)

export const startScheduledJobs = async () => {
  try {
    postCountWorker.start()
    
    queue.schedule('post-count', { cron: '* * * * *' }) // Every minute
    
    logger.info('PlainJob scheduler started - post count job will run every minute')
  } catch (error) {
    logger.error('Failed to start scheduled jobs:', error)
    throw error
  }
}

export const stopScheduledJobs = async () => {
  try {
    await postCountWorker.stop()
    logger.info('PlainJob scheduler stopped')
  } catch (error) {
    logger.error('Error stopping scheduled jobs:', error)
  }
}

export const enqueueButtonMessage = async (message: string) => {
  try {
    const job = queue.add('button-message', {
      message,
      timestamp: Date.now()
    })
    logger.info(`Enqueued button message job ${job.id}: "${message}"`)
    return job
  } catch (error) {
    logger.error('Failed to enqueue button message:', error)
    throw error
  }
}
