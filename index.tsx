import { serve } from "bun";
import index from "./client/index.html";
import api from "./server/api";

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

console.log(`🚀 Server running at ${server.url}`);
