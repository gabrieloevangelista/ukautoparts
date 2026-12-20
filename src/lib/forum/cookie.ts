/** The login cookie lasts 30 days. Supabase's default is over a year. */
export const COOKIE_OPTIONS = { maxAge: 60 * 60 * 24 * 30 } as const;
