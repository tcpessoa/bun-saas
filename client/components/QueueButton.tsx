import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

export function QueueButton() {
  const [message, setMessage] = useState("");
  const enqueueMutation = api.jobs.useEnqueueButtonMessage();

  const handleSendMessage = async () => {
    if (!message.trim()) return;
    
    try {
      const result = await enqueueMutation.mutateAsync({ message: message.trim() });
      console.log('Message enqueued:', result);
      setMessage("");
    } catch (error) {
      console.error('Failed to enqueue message:', error);
    }
  };

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-muted mb-8">
      <CardHeader>
        <CardTitle className="text-xl">Queue Message</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Enter a message to send to the queue..."
            disabled={enqueueMutation.isPending}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!message.trim() || enqueueMutation.isPending}
            className="w-full"
          >
            {enqueueMutation.isPending ? "Sending..." : "Send to Queue"}
          </Button>
          {enqueueMutation.isSuccess && (
            <p className="text-sm text-green-600">Message sent successfully! Check the server logs to see it being processed.</p>
          )}
          {enqueueMutation.isError && (
            <p className="text-sm text-red-600">Failed to send message. Please try again.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}