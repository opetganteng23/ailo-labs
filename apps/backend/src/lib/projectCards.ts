/** Shared by the Projects page and the homepage so both list projects the same way. */

const STATUS_RANK: Record<string, number> = { completed: 0, ongoing: 1, planned: 2 };

type Sortable = { status?: string; publishedAt?: Date | string; createdAt?: Date | string };

const time = (p: Sortable) => new Date(p.publishedAt ?? p.createdAt ?? 0).getTime() || 0;

/**
 * Completed first, then ongoing, then planned. Finished work reads as a timeline (oldest first);
 * work in progress shows the most recent first.
 */
export function sortProjects<T extends Sortable>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const rank = (STATUS_RANK[a.status ?? ""] ?? 9) - (STATUS_RANK[b.status ?? ""] ?? 9);
    if (rank !== 0) return rank;
    return a.status === "completed" ? time(a) - time(b) : time(b) - time(a);
  });
}

/** "EduNusa v.01" -> "EduNusa": a trailing version number is noise on a card. */
export function stripVersion(title: string): string {
  return title.replace(/\s+v\.?\s*\d+(?:\.\d+)*\s*$/i, "").trim() || title;
}

/** The short name shown on a card: the admin's own card title when set, otherwise the title without its version. */
export function cardTitleOf(p: { title: string; cardTitle?: string }): string {
  return p.cardTitle?.trim() || stripVersion(p.title);
}

/** The short text shown on a card: the admin's own card summary when set, otherwise the short description. */
export function cardSummaryOf(p: { description: string; cardSummary?: string }): string {
  return p.cardSummary?.trim() || p.description;
}
