// Kanal sosial bersama (Task 2 redesign; dipindah dari SocialLinks.tsx).
// Semua nilai saat ini placeholder `[...]` (konten pending pemilik);
// placeholder/kosong/blank -> kanal tersembunyi, tidak ada tautan rusak.
// Pemilik mengisi SOCIAL_VALUES final untuk menampilkan kanal.

export type SocialKey =
  "email" | "whatsapp" | "instagram" | "github" | "linkedin" | "threads";

export type SocialLabels = Record<SocialKey, string>;

export const PLACEHOLDER = "[...]";

export const SOCIAL_VALUES: Record<SocialKey, string | null> = {
  email: PLACEHOLDER,
  whatsapp: PLACEHOLDER,
  instagram: PLACEHOLDER,
  github: PLACEHOLDER,
  linkedin: PLACEHOLDER,
  threads: PLACEHOLDER,
};

export function isPlaceholder(value: string | null | undefined): boolean {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" || trimmed === PLACEHOLDER;
}

export function whatsappHref(value: string): string {
  if (/^https?:\/\//i.test(value)) return value;
  const digits = value.replace(/\D/g, "");
  return `https://wa.me/${digits}`;
}

export type SocialChannel = { key: SocialKey; label: string; href: string };

const SOCIAL_KEY_ORDER: SocialKey[] = [
  "email",
  "whatsapp",
  "instagram",
  "github",
  "linkedin",
  "threads",
];

export function listSocialChannels(
  labels: SocialLabels,
  values: Record<SocialKey, string | null> = SOCIAL_VALUES,
): SocialChannel[] {
  return SOCIAL_KEY_ORDER.filter((key) => !isPlaceholder(values[key])).map(
    (key) => {
      const value = values[key]?.trim() ?? "";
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
    },
  );
}
