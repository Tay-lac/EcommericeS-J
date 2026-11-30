export type Review = {
  id: string;
  rating: number;
  title?: string;
  body: string;
  author: string;
  /** ISO date string. */
  createdAt: string;
  verifiedBuyer: boolean;
};

export type ReviewSummary = {
  /** 0 when there are no reviews. */
  average: number;
  count: number;
  reviews: Review[];
};
