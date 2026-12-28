export interface CreateLinkRequest {
  destination: string;
  customCode?: string;
}

export interface LinkResponse {
  shortCode: string;
  shortUrl: string;
  destination: string;
  createdAt: string;
}

export interface ReferrerCount {
  referrer: string;
  clicks: number;
}

export interface StatsResponse {
  shortCode: string;
  totalClicks: number;
  topReferrers: ReferrerCount[];
}
