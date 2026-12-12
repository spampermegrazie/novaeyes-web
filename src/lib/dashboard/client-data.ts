import "server-only";
import { read } from "./session";

// Data for one client's workspace in the admin dashboard. Same rule as data.ts: everything goes
// through the api function with the admin's session, so scoping is enforced in one place.

const get = read;

export type Campaign = {
  id: string;
  client_id: string;
  name: string;
  thumbnail_url: string | null;
  budget: number;
  goal_views: number;
  goal_clips: number;
  target_cpm: number;
  is_active: boolean;
  created_at: string;
};

export const listCampaigns = (clientId: string) => get<Campaign[]>("api/campaigns", { client_id: clientId });

export type Submission = {
  id: string;
  campaign_id: string;
  campaign_name: string;
  link: string;
  platform: "tiktok" | "instagram" | "youtube";
  status: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  paid: number;
  posted_at: string;
  video_key: string | null;
  video_status: string | null;
  video_url: string | null;
  thumbnail_url: string | null;
  video_error: string | null;
};

export type SubmissionPage = { total: number; items: Submission[]; video_counts: { ready: number; failed: number; missing: number } };

export type SubmissionFilters = {
  campaign?: string;
  status?: string[];
  platform?: string[];
  video?: "all" | "ready" | "missing" | "failed";
  sort?: "views" | "newest" | "oldest" | "paid";
  page?: number;
};

export const PAGE_SIZE = 50;

export function listSubmissions(clientId: string, f: SubmissionFilters) {
  return get<SubmissionPage>("api/dash-submissions", {
    client_id: clientId,
    campaign_id: f.campaign,
    status: f.status?.length ? f.status.join(",") : undefined,
    platform: f.platform?.length ? f.platform.join(",") : undefined,
    video: f.video ?? "all",
    sort: f.sort ?? "views",
    limit: String(PAGE_SIZE),
    offset: String(((f.page ?? 1) - 1) * PAGE_SIZE),
  });
}

export type Analytics = {
  platforms: { platform: string; submissions: number; clips: number; views: number; verified_views: number; likes: number; comments: number; shares: number; spend: number }[];
  statuses: { status: string; count: number; views: number }[];
  top: { id: string; link: string; platform: string; status: string; views: number; likes: number; comments: number; shares: number; posted_at: string; campaign_name: string; thumbnail_url: string | null; video_url: string | null }[];
  /** One row per day with clips: counts by review status, views (all and approved), spend and engagement. */
  daily: { day: string; submissions: number; approved: number; rejected: number; pending: number; views?: number; approved_views?: number; spend?: number; engagement?: number }[];
};

export type AnalyticsStatus = "approved" | "pending" | "rejected";
export type AnalyticsFilters = { campaign?: string; platform?: "tiktok" | "instagram" | "youtube"; status?: AnalyticsStatus };

/** With a status filter every number counts clips of that status; without it, engagement and top count approved clips. */
export const getAnalytics = (clientId: string, from: string | null, f: AnalyticsFilters = {}) =>
  get<Analytics>("api/dash-analytics", { client_id: clientId, from, campaign_id: f.campaign, platform: f.platform, status: f.status });

export type DocumentRow = { id: string; client_id: string; name: string; file_path: string; file_size: number; mime_type: string; created_at: string };
export const listDocuments = (clientId: string) => get<DocumentRow[]>("api/documents", { client_id: clientId });

export type Report = { id: string; client_id: string; title: string; content: string; period_start: string; period_end: string; created_at: string; updated_at: string };
export const listReports = (clientId: string) => get<Report[]>("api/reports", { client_id: clientId });

export type TeamUser = {
  id: string;
  client_id: string;
  username: string;
  email: string | null;
  display_name: string | null;
  created_at: string;
  must_change_password: boolean;
  created_by_client: boolean;
};
export const listTeam = (clientId: string) => get<TeamUser[]>("api/client-users", { client_id: clientId });

export type Feedback = {
  id: string;
  client_id: string;
  score: number;
  comment: string | null;
  referral_interest: boolean;
  created_at: string;
  submitted_by_name: string | null;
  submitted_by_email: string | null;
};
export const listFeedback = (clientId: string) => get<Feedback[]>("api/client-feedback", { client_id: clientId });

export type OnboardingRequest = {
  id: string;
  client_id: string;
  campaign_id: string | null;
  status: string;
  questions: { id?: string; label: string; type?: string; help?: string | null; options?: string[]; required?: boolean }[];
  answers: Record<string, unknown>;
  submitted_by_name: string | null;
  submitted_by_email: string | null;
  created_at: string;
  submitted_at: string | null;
};
export const listOnboarding = (clientId: string) => get<OnboardingRequest[]>("api/onboarding-requests", { client_id: clientId });

export type CampaignFormat = { id: string; campaign_id: string; title: string; description: string | null; image_url: string | null; example_url: string | null; sort_order: number };
export const listFormats = (campaignId: string) => get<CampaignFormat[]>("api/campaign-formats", { campaign_id: campaignId });

/** The top clips of one campaign (or client) by views, for the campaign page. */
export function topSubmissions(clientId: string, campaignId: string | undefined, limit = 5) {
  return get<SubmissionPage>("api/dash-submissions", { client_id: clientId, campaign_id: campaignId, status: "approved", sort: "views", limit: String(limit), offset: "0" });
}
