/** Digits only, suitable for wa.me / WhatsApp click-to-chat (no + prefix). */
export function normalizePhoneDigits(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return null;
  return digits;
}
