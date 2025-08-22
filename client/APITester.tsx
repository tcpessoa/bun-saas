import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import React, { useRef, type FormEvent } from "react";
import { api, apiClient } from "@/lib/api";
import type { Post } from "../../domain/post";

export function APITester() {
  const responseInputRef = useRef<HTMLTextAreaElement>(null);
  
  // React Query hooks - no manual state management needed!
  const { data: posts, isLoading, error, refetch } = api.posts.useGetAll();
  const createPostMutation = api.posts.useCreate();

  // Update response textarea when posts change
  React.useEffect(() => {
    if (posts) {
      responseInputRef.current!.value = JSON.stringify(posts, null, 2);
    }
    if (error) {
      responseInputRef.current!.value = `Error: ${error.message}`;
    }
  }, [posts, error]);

  const handleCreatePost = () => {
    createPostMutation.mutate({
      title: `Test Post ${Date.now()}`,
      content: 'This post was created using React Query + Hono client!'
    }, {
      onSuccess: (newPost) => {
        console.log('Post created:', newPost);
        responseInputRef.current!.value = `✅ Post created!\n\n${JSON.stringify(newPost, null, 2)}`;
      },
      onError: (error) => {
        console.error('Error creating post:', error);
        responseInputRef.current!.value = `❌ Error creating post: ${error.message}`;
      }
    });
  };

  const testEndpoint = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const form = e.currentTarget;
      const formData = new FormData(form);
      const endpoint = formData.get("endpoint") as string;
      const url = new URL(endpoint, location.href);
      const method = formData.get("method") as string;
      
      console.log(`Making ${method} request to: ${url}`);
      const res = await fetch(url, { method });
      
      const responseText = await res.text();
      console.log(`Response text:`, responseText);
      
      // Try to parse as JSON
      try {
        const data = JSON.parse(responseText);
        responseInputRef.current!.value = JSON.stringify(data, null, 2);
      } catch (jsonError) {
        // If JSON parsing fails, show the raw response
        responseInputRef.current!.value = `JSON Parse Error: ${jsonError}\n\nRaw Response:\n${responseText}`;
      }
    } catch (error) {
      console.error('Fetch error:', error);
      responseInputRef.current!.value = `Request Error: ${error}`;
    }
  };

  return (
    <div className="mt-8 mx-auto w-full max-w-2xl text-left flex flex-col gap-4">
      {/* React Query + Hono Client Actions */}
      <div className="flex gap-2">
        <Button 
          onClick={() => refetch()} 
          disabled={isLoading}
          variant="default"
        >
          {isLoading ? 'Loading...' : 'Refetch Posts'}
        </Button>
        <Button 
          onClick={handleCreatePost} 
          disabled={createPostMutation.isPending}
          variant="outline"
        >
          {createPostMutation.isPending ? 'Creating...' : 'Create Test Post'}
        </Button>
      </div>

      {/* Posts Count Display */}
      {posts && posts.length > 0 && (
        <p className="text-sm text-muted-foreground">
          🚀 Loaded {posts.length} posts using React Query + Hono client
        </p>
      )}

      {/* Loading/Error States */}
      {isLoading && !posts && (
        <p className="text-sm text-muted-foreground">⏳ Loading posts...</p>
      )}
      {error && (
        <p className="text-sm text-destructive">❌ Error: {error.message}</p>
      )}

      {/* Raw API Tester (Legacy) */}
      <form
        onSubmit={testEndpoint}
        className="flex items-center gap-2 bg-card p-3 rounded-xl font-mono border border-input w-full"
      >
        <Select name="method" defaultValue="GET">
          <SelectTrigger className="w-[100px]">
            <SelectValue placeholder="Method" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="GET">GET</SelectItem>
            <SelectItem value="POST">POST</SelectItem>
          </SelectContent>
        </Select>

        <Input
          type="text"
          name="endpoint"
          defaultValue="/api/posts"
          className={cn(
            "flex-1 font-mono",
            "bg-transparent border-0 shadow-none",
            "focus-visible:ring-0 focus-visible:ring-offset-0",
          )}
          placeholder="/api/posts"
        />

        <Button type="submit" variant="secondary" disabled={isLoading || createPostMutation.isPending}>
          Send (Raw)
        </Button>
      </form>

      <textarea
        ref={responseInputRef}
        readOnly
        placeholder="Response will appear here..."
        className={cn(
          "w-full min-h-[140px] bg-card",
          "border border-input rounded-xl p-3",
          "font-mono resize-y",
          "placeholder:text-muted-foreground",
        )}
      />
    </div>
  );
}
