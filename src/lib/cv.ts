// Pending pemilik task 008. `[...]` = file + href final belum tersedia;
// jangan membuat CV palsu. `[...]`.
export const CV_HREF = "[...]";

// Task 096: placeholder href bukan link valid — tombol CV disembunyikan
// sampai pemilik menyediakan file final (no broken links).
export function hasCvFile(href: string | null | undefined = CV_HREF): boolean {
  const trimmed = href?.trim() ?? "";
  const normalized = trimmed.toLowerCase();
  return (
    trimmed !== "" &&
    trimmed !== "[...]" &&
    normalized !== "null" &&
    normalized !== "unavailable"
  );
}
