export interface DisplayableFeedback {
  id: string;
  name: string | null;
  rating: number;
  comment: string | null;
  createdAt: string | Date;
  showOnSite: boolean;
}

export interface FeedbackAuthor {
  name: string | null;
  user?: { name: string | null } | null;
}

export const MAX_DISPLAYED_TESTIMONIALS = 3;

export function hasUsableComment(comment: string | null | undefined): boolean {
  return typeof comment === "string" && comment.trim().length > 0;
}

export function compareTestimonials(
  a: DisplayableFeedback,
  b: DisplayableFeedback
): number {
  if (b.rating !== a.rating) return b.rating - a.rating;

  const aTime = new Date(a.createdAt).getTime();
  const bTime = new Date(b.createdAt).getTime();
  if (bTime !== aTime) return bTime - aTime;

  if (a.id < b.id) return -1;
  if (a.id > b.id) return 1;
  return 0;
}

export function selectTestimonials<T extends DisplayableFeedback>(
  feedbacks: T[]
): T[] {
  const ranked = [...feedbacks];
  ranked.sort(compareTestimonials);
  return ranked.slice(0, MAX_DISPLAYED_TESTIMONIALS);
}

export function displayName(name: string | null | undefined): string {
  return typeof name === "string" && name.trim().length > 0 ? name : "Anonymous";
}

export function resolveFeedbackName(feedback: FeedbackAuthor): string | null {
  const registeredName = feedback.user?.name;
  if (
    typeof registeredName === "string" &&
    registeredName.trim().length > 0
  ) {
    return registeredName;
  }

  if (feedback.user) return null;

  const submittedName = feedback.name;
  return typeof submittedName === "string" && submittedName.trim().length > 0
    ? submittedName
    : null;
}
