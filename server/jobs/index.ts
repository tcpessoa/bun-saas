import { bun, defineQueue, defineWorker } from 'plainjob'
import Database from 'bun:sqlite'
import { db } from '../db'
import { posts } from '../db/schema'
import { count } from 'drizzle-orm'
import { logger } from '../../shared/logger'
import { SQLITE_JOBS_DB_PATH } from 'shared/constants'

// Initialize PlainJob connection and queue
const connection = bun(new Database(SQLITE_JOBS_DB_PATH, { strict: true }))
const queue = defineQueue({ connection })

// Worker to fetch and log post count
const postCountWorker = defineWorker(
  'post-count',
  async (job) => {
    try {
      const result = await db.select({ count: count() }).from(posts)
      const totalPosts = result[0]?.count || 0
      
      logger.info(`📊 Scheduled job ${job.id}: Total posts in database: ${totalPosts}`)
      
      return { totalPosts, timestamp: new Date().toISOString() }
    } catch (error) {
      logger.error('❌ Error fetching post count in job:', error)
      throw error
    }
  },
  { queue }
)

export const startScheduledJobs = async () => {
  try {
    postCountWorker.start()
    
    // Schedule a recurring job every minute using cron
    queue.schedule('post-count', { cron: '* * * * *' }) // Every minute
    
    logger.info('🚀 PlainJob scheduler started - post count job will run every minute')
  } catch (error) {
    logger.error('❌ Failed to start scheduled jobs:', error)
    throw error
  }
}

export const stopScheduledJobs = async () => {
  try {
    await postCountWorker.stop()
    logger.info('⏹️ PlainJob scheduler stopped')
  } catch (error) {
    logger.error('❌ Error stopping scheduled jobs:', error)
  }
}
