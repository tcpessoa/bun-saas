import { Card, CardContent } from "@/components/ui/card";
import { PostList } from "./components/PostList";
import { CreatePostForm } from "./components/CreatePostForm";
import { QueueButton } from "./components/QueueButton";
import "./index.css";

import logo from "./logo.svg";
import reactLogo from "./react.svg";

export function App() {
  return (
    <div className="container mx-auto p-8 relative z-10">
      <div className="flex justify-center items-center gap-8 mb-8">
        <img
          src={logo}
          alt="Bun Logo"
          className="h-24 p-4 transition-all duration-300 hover:drop-shadow-[0_0_2em_#646cffaa]"
        />
        <img
          src={reactLogo}
          alt="React Logo"
          className="h-24 p-4 transition-all duration-300 hover:drop-shadow-[0_0_2em_#61dafbaa] [animation:spin_20s_linear_infinite]"
        />
      </div>

      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-2">Posts</h1>
        <p className="text-muted-foreground">Create and view posts</p>
      </div>

      <CreatePostForm />
      <QueueButton />
      <PostList view="cards" />
    </div>
  );
}

export default App;
