import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api } from "@/lib/api";
import type { Post } from "../../domain/post";

interface PostListProps {
  view?: "table" | "cards";
}

export function PostList({ view = "cards" }: PostListProps) {
  const { data: posts, isLoading, error } = api.posts.useGetAll();

  if (isLoading) {
    return <div className="text-center">Loading posts...</div>;
  }

  if (error) {
    return <div className="text-center text-red-500">Error loading posts</div>;
  }

  if (!posts || posts.length === 0) {
    return <div className="text-center text-muted-foreground">No posts found</div>;
  }

  if (view === "table") {
    return (
      <div className="w-full">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Content</TableHead>
              <TableHead>Created At</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.map((post: Post) => (
              <TableRow key={post.id}>
                <TableCell className="font-medium">{post.title}</TableCell>
                <TableCell className="max-w-md truncate">{post.content}</TableCell>
                <TableCell>{new Date(post.createdAt).toLocaleDateString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {posts.map((post: Post) => (
        <Card key={post.id} className="bg-card/50 backdrop-blur-sm border-muted">
          <CardHeader>
            <CardTitle className="text-lg">{post.title}</CardTitle>
            <p className="text-sm text-muted-foreground">
              {new Date(post.createdAt).toLocaleDateString()}
            </p>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{post.content}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}