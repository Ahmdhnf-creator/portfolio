// Kanal sosial kontak + Footer shared (task 007 + tasks029 + 048).
// Hanya Email / WhatsApp / Instagram / GitHub / LinkedIn; tidak ada
// kanal baru. Value `[...]`, kosong, `null`, blank -> kanal
// tersembunyi + no broken links. Value `[...]`.
const PLACEHOLDER = "[...]";

export type SocialKey =
  "email" | "whatsapp" | "instagram" | "github" | "linkedin";

export type SocialLabels = Record<SocialKey, string>;

// Konten final task 007. `[...]` pending pemilik; no invented.
const SOCIAL_VALUES: Record<SocialKey, string | null> = {
  email: PLACEHOLDER, // mis. hanif@example.com | kosong -> sembunyikan
  whatsapp: PLACEHOLDER, // mis. +62 812-3456-7890 | kosong
  instagram: PLACEHOLDER, // mis. https://instagram.com/user | kosong
  github: PLACEHOLDER, // mis. https://github.com/user | kosong
  linkedin: PLACEHOLDER, // mis. https://linkedin.com/in/user | kosong
};

function isPlaceholder(value: string | null): boolean {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" || trimmed === PLACEHOLDER;
}

function whatsappHref(value: string): string {
  if (/^https?:\/\//i.test(value)) return value;
  // Nomor lokal/internasional → `wa.me` digit saja.
  const digits = value.replace(/\D/g, "");
  return `https://wa.me/${digits}`;
}

function Icon({ name }: { name: SocialKey }) {
  const common = {
    "aria-hidden": true,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-5 w-5",
  };
  switch (name) {
    case "email":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3.5 7 8.5 6 8.5-6" />
        </svg>
      );
    case "whatsapp":
      return (
        <svg {...common}>
          <path d="M21 12a9 9 0 0 1-13 8l-4 1 1-4a9 9 0 1 1 16-5Z" />
          <path d="M9.5 9.5c.2 1.5 1 3 2.5 4.5s3 2.3 4.5 2.5" />
        </svg>
      );
    case "instagram":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "github":
      return (
        <svg {...common}>
          <path d="M9 19c-4 1.3-4-2-5.5-2.5m11 5v-3.2a3 3 0 0 0-.8-2.3c2.7-.3 5.5-1.3 5.5-5.9a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.3 1.2a11.4 11.4 0 0 0-6 0C6.2 4.4 5.2 4.7 5.2 4.7a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 3.8 11c0 4.6 2.8 5.6 5.5 5.9a3 3 0 0 0-.8 2.3V22" />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M8 11v6m0-9v.01M12 17v-6m4 6v-3.5a2.5 2.5 0 0 0-5 0V17" />
        </svg>
      );
  }
}

export function SocialLinks({
  label,
  labels,
}: {
  label: string;
  labels: SocialLabels;
}) {
  const socials = (Object.keys(SOCIAL_VALUES) as SocialKey[])
    .filter((key) => !isPlaceholder(SOCIAL_VALUES[key]))
    .map((key) => {
      const value = SOCIAL_VALUES[key]?.trim() ?? "";
      let href: string;
      switch (key) {
        case "email":
          href = `mailto:${value}`;
          break;
        case "whatsapp":
          href = whatsappHref(value);
          break;
        default:
          href = value;
      }
      return { key, label: labels[key], href };
    });

  if (socials.length === 0) return null;

  return (
    <nav aria-label={label} className="flex flex-col gap-3">
      <ul className="flex list-none items-center gap-3">
        {socials.map((social) => (
          <li key={social.key}>
            <a
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.label}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 text-ink transition-colors hover:border-ink hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none"
            >
              <Icon name={social.key} />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
