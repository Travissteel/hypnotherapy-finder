import { revalidatePath } from 'next/cache';

/**
 * Refresh one public profile after a claim approval or profile edit.
 * Pages are fully static, so this is how a Supabase change shows up before
 * the next deploy. Only the one path — revalidating `/practitioner` would
 * rewrite every listing into the ISR cache.
 */
export function revalidatePractitionerProfile(slug: string | null | undefined) {
  if (!slug) return;
  try {
    revalidatePath(`/practitioner/${slug}`);
  } catch (error) {
    console.error('Failed to revalidate practitioner page', slug, error);
  }
}
