import { serve } from "bun";
import index from "./client/index.html";
import api from "./server/api";
import logger from "shared/logger";
import { buttonMessageWorker, startScheduledJobs } from "server/jobs";

const server = serve({
  routes: {
    // Serve index.html for all unmatched routes.
    "/*": index,
    
    // Mount Hono API at /api/*
    "/api/*": api.fetch,
  },

  development: process.env.NODE_ENV !== "production" && {
    // Enable browser hot reloading in development
    hmr: true,

    // Echo console logs from the browser to the server
    console: true,
  },
});

logger.info(`🚀 Server running at ${server.url}`);

// starting consumers in the same process
// if preferred it is trivial to move them to separate processes

// start the scheduled jobs in the same process
startScheduledJobs().catch(error => {
  logger.error('Failed to start scheduled jobs:', error)
})

// start the workers/consumers in the same process
logger.info('Starting background workers...')
buttonMessageWorker.start().catch(error => {
  logger.error('Failed to start button message worker:', error)
})
