export function whatsAppShareUrl(text: string): string {
  const encoded = encodeURIComponent(text);
  return `https://wa.me/?text=${encoded}`;
}

/**
 * Opens WhatsApp to the user's number with a pre-filled message containing the verification code.
 * `phoneDigits` = E.164 digits only, no + (same format as wa.me).
 */
export function whatsAppVerificationDraftUrl(
  phoneDigits: string,
  code: string
): string {
  const text = `Your Calisthenics Coach verification code is: ${code}\n\nReturn to the app and enter this code.`;
  return `https://wa.me/${phoneDigits.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

export function reminderMessage(opts: {
  day: number;
  label: string;
  minutes: number;
  streak: number;
}): string {
  return `💪 Day ${opts.day}: ${opts.label} (${opts.minutes} min)\nDon’t break your streak 🔥 — you’re at ${opts.streak} days.`;
}

export function badgeShareMessage(opts: {
  badgeName: string;
  programDay: number;
  siteUrl: string;
}): string {
  return `🔥 I just earned the ${opts.badgeName} badge!\nDay ${opts.programDay} done 💪\nJoin me: ${opts.siteUrl}`;
}

/** Rich share text with category emoji + how the badge is earned (WhatsApp). */
export function badgeDetailedShareMessage(opts: {
  categoryEmoji: string;
  badgeName: string;
  description: string;
  programDay: number;
  siteUrl: string;
}): string {
  const day = Math.min(Math.max(opts.programDay, 1), 30);
  return `${opts.categoryEmoji} ${opts.badgeName}\n${opts.description}\n\n💪 Day ${day} on my 20-Min Calisthenics Coach plan.\nJoin me: ${opts.siteUrl}/?ref=challenge`;
}

export function workoutCompletionShareMessage(opts: {
  programDay: number;
  minutes: number;
  streak: number;
  siteUrl: string;
}): string {
  return `💪 Finished Day ${opts.programDay} (${opts.minutes} min) on my 20-Min Calisthenics Coach plan!\nStreak: ${opts.streak} days 🔥\nJoin me: ${opts.siteUrl}/?ref=challenge`;
}
