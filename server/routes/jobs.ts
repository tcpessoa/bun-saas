import { Hono } from 'hono'
import { enqueueButtonMessage } from '../jobs'
import { z } from 'zod'
import { zValidator } from '@hono/zod-validator'

const buttonMessageSchema = z.object({
  message: z.string().min(1).max(500)
})

const jobs = new Hono()
.post('/button-message', zValidator('json', buttonMessageSchema), async (c) => {
  try {
    const { message } = c.req.valid('json')
    
    const job = await enqueueButtonMessage(message)
    
    return c.json({
      success: true,
      jobId: job.id,
      message: 'Job enqueued successfully'
    })
  } catch (error) {
    console.error('Failed to enqueue button message:', error)
    return c.json({
      success: false,
      error: 'Failed to enqueue message'
    }, 500)
  }
})

export default jobs
