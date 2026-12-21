export interface ForumUser { id: string; email: string; displayName: string; isAdmin: boolean }

export type Status = "visible" | "hidden";

export interface Author { id: string; name: string; isAdmin: boolean }

export interface Thread {
  id: string;
  modelId: string;
  author: Author;
  title: string;
  body: string;
  status: Status;
  createdAt: string;
}

export interface Comment {
  id: string;
  target: string;
  author: Author;
  body: string;
  status: Status;
  createdAt: string;
}

export interface ProductReview {
  id: string;
  /** Slug of the part. */
  product: string;
  author: Author;
  rating: 1 | 2 | 3 | 4 | 5;
  car: string;
  body: string;
  status: Status;
  createdAt: string;
}

export type ModKind = "thread" | "comment" | "review";

export interface Stats { same: number; comments: number; mine: boolean }

export type ReportKind = "thread" | "comment" | "known";

export interface Report {
  id: string;
  kind: ReportKind;
  /** Thread or comment id, or the discussion target for a known problem. */
  ref: string;
  /** Where to look, for example /forum/bmw-3-series-f30/<thread>. */
  path: string;
  reason: string;
  details: string;
  reporterName: string | null;
  contact: string | null;
  status: "open" | "done";
  createdAt: string;
  /** The reported text, when it still exists. */
  excerpt: string | null;
}

export type Fail = { error: string };
export type AuthResult = { ok: true; needsConfirmation?: boolean } | Fail;

/** Everything the forum needs from storage. Policy (filters, limits, who may act) lives in the actions, not here. */
export interface ForumStore {
  readonly name: "supabase" | "local";
  currentUser(): Promise<ForumUser | null>;
  signUp(input: { email: string; password: string; displayName: string; fullName: string; phone: string }): Promise<AuthResult>;
  signIn(input: { email: string; password: string }): Promise<AuthResult>;
  signOut(): Promise<void>;
  deleteAccount(userId: string): Promise<void>;
  nameTaken(displayName: string): Promise<boolean>;

  threadCounts(): Promise<Record<string, number>>;
  listThreads(modelId: string, includeHidden: boolean): Promise<Thread[]>;
  latestThreads(limit: number): Promise<Thread[]>;
  getThread(id: string): Promise<Thread | null>;
  createThread(input: { modelId: string; authorId: string; title: string; body: string }): Promise<Thread>;

  listComments(target: string, includeHidden: boolean): Promise<Comment[]>;
  addComment(input: { target: string; authorId: string; body: string }): Promise<Comment>;

  stats(targets: string[], viewerId: string | null): Promise<Record<string, Stats>>;
  toggleSame(target: string, userId: string): Promise<boolean>;

  recentActivity(userId: string, sinceMs: number): Promise<{ threads: number[]; comments: number[] }>;

  listReviews(product: string, includeHidden: boolean): Promise<ProductReview[]>;
  hasReviewed(product: string, userId: string): Promise<boolean>;
  addReview(input: { product: string; authorId: string; rating: number; car: string; body: string }): Promise<void>;

  setHidden(kind: ModKind, id: string, hidden: boolean): Promise<void>;
  remove(kind: ModKind, id: string): Promise<void>;

  createReport(input: { kind: ReportKind; ref: string; path: string; reason: string; details: string; reporterId: string | null; contact: string | null }): Promise<void>;
  listReports(status: "open" | "done"): Promise<Report[]>;
  resolveReport(id: string): Promise<void>;
}
