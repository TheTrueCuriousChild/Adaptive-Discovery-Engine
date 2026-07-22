export type Content = {
  _id: string;
  title: string;
  type: "movie" | "series" | "documentary" | "short";
  synopsis: string;
  posterUrl: string;
  backdropUrl: string;
  releaseDate: string;
  durationMinutes: number;
  languages: string[];
  genres: string[];
  moods: string[];
  creators: string[];
  cast: string[];
  platforms: string[];
  ageRating: string;
  metrics: {
    views: number;
    saves: number;
    watched: number;
    ratings: number;
    ratingScore: number;
    discussionCount: number;
  };
  matchScore?: number;
  reason?: string;
};

export type User = {
  _id: string;
  name: string;
  username: string;
  email?: string;
  avatar?: string;
  bio?: string;
  stats?: {
    watched: number;
    saved: number;
    reviews: number;
    followers: number;
    following: number;
  };
};

export type Review = {
  _id: string;
  rating: "perfection" | "go_for_it" | "timepass" | "skip_it";
  review: string;
  updatedAt: string;
  user: User;
  content: Content;
};

export type Collection = {
  _id: string;
  name: string;
  description: string;
  mood: string;
  owner: User;
  items: Content[];
};
