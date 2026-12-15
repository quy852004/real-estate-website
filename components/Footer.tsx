import { Phone, Mail, MessageCircle } from "lucide-react";
import type { Messages } from "@/lib/i18n";
import { t } from "@/lib/format";
import { SITE } from "@/lib/site";

export default function Footer({ m }: { m: Messages }) {
  const link = "inline-flex items-center gap-2 hover:text-primary";
  return (
    <footer className="dark-surface bg-navy-deep">
      <div className="mx-auto grid max-w-[var(--container-page)] gap-10 px-4 py-14 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <p className="font-display text-2xl font-semibold">{SITE.name}</p>
          <p className="mt-1 text-xs uppercase tracking-[0.18em] text-muted">{m.site.tagline}</p>
          <p className="mt-4 max-w-xs text-sm text-muted">{m.owner.role}</p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted">{m.footer.contact}</p>
          <p>
            <a
              href={`tel:${SITE.phoneRaw}`}
              className={link}>
              <Phone size={14} />
              {SITE.phone}
            </a>
          </p>
          <p>
            <a
              href={`mailto:${SITE.email}`}
              className={link}>
              <Mail size={14} />
              {SITE.email}
            </a>
          </p>
          <p className="text-muted">
            <span className="font-semibold">
              <MessageCircle
                size={14}
                className="mr-2 inline"
              />
              KakaoTalk: {SITE.kakao}
            </span>
          </p>
          <p className="flex gap-4 pt-1">
            <a
              href={SITE.whatsapp}
              className="hover:text-primary"
              target="_blank"
              rel="noopener noreferrer">
              WhatsApp
            </a>
            <a
              href={SITE.zalo}
              className="hover:text-primary"
              target="_blank"
              rel="noopener noreferrer">
              Zalo
            </a>
            <a
              href={SITE.telegram}
              className="hover:text-primary"
              target="_blank"
              rel="noopener noreferrer">
              Telegram
            </a>
            <a
              href={SITE.facebook}
              className="hover:text-primary"
              target="_blank"
              rel="noopener noreferrer">
              Facebook
            </a>
          </p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted">{m.contact.channels}</p>
          <p>
            <a
              href={SITE.channels.house}
              target="_blank"
              rel="noopener noreferrer"
              className={link}>
              {m.contact.house}
            </a>
          </p>
          <p>
            <a
              href={SITE.channels.apartments}
              target="_blank"
              rel="noopener noreferrer"
              className={link}>
              {m.contact.apartments}
            </a>
          </p>
          <p>
            <a
              href={SITE.channels.villas}
              target="_blank"
              rel="noopener noreferrer"
              className={link}>
              {m.contact.villas}
            </a>
          </p>
        </div>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-[var(--container-page)] px-4 py-4 text-xs text-muted text-center">
          {t(m.footer.rights, { year: new Date().getFullYear() })}
        </p>
      </div>
    </footer>
  );
}
