export interface User {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
}

export interface Author {
  id: string;
  name: string;
  profileImage?: string;
}

export interface FollowStats {
  followers: number;
  following: number;
}

export interface Blog {
  id: string;
  title: string;
  content: string;
  image: string;
  author?: Author | string;
  createdAt: string;
}
