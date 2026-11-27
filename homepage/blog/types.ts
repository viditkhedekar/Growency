export type Article = {
  slug: string;
  title: string;
  description: string;
  sections: {
    heading?: string;
    paragraphs: string[];
    example?: string;
  }[];
  sources?: { label: string; url: string }[];
};
