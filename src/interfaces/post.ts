export type Post = {
  slug: string;
  title: string;
  date: string;
  coverImage: string;
  excerpt: string;
  ogImage: {
    url: string;
  };
  content: string;
  intro?: string;
  location?: string;
  dateRange?: string;
  type?: string;
  sorting?: number;
  personaSorting?: Record<string, number>;
  area?: string[];
  skill?: string[];
  favicon?: string;
  firstImage?: string;
  featuredIn?: string[];
  displayIn?: string[];
  personaIntros?: Record<string, string>;
};
