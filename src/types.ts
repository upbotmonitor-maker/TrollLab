export interface Comment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
  isAi: boolean;
}

export interface Reactions {
  like: number;
  laugh: number;
  shock: number;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  mediaType: "text" | "image" | "video";
  mediaUrl?: string;
  author: string;
  createdAt: string;
  reactions: Reactions;
  comments: Comment[];
  tags: string[];
}

export interface UserProfile {
  username: string;
  avatarUrl: string;
  totalPostsCreated: number;
  totalReactionsReceived: number;
}

export type TabType = "feed" | "hall-of-fame" | "templates" | "rules";
