import type { Locale } from "@/i18n/config";

export type Messages = typeof import("@/messages/vi.json");
export async function getMessages(locale: Locale) {
  return (await import(`@/messages/${locale}.json`)).default as Messages;
}
