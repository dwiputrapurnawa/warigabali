export function printPewacakan(owner: string, birthDate: string, wuku: string) {
  const slug = (value: string) => value.normalize("NFKD").replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
  const originalTitle = document.title;
  const title = `Pewacakan-${slug(owner) || birthDate}-${slug(wuku)}`;
  let fallback: number | undefined;

  function restore() {
    window.removeEventListener("afterprint", restore);
    window.clearTimeout(fallback);
    if (document.title === title) document.title = originalTitle;
  }

  window.addEventListener("afterprint", restore, { once: true });
  document.title = title;
  try {
    window.print();
    // Some browsers return before the native dialog closes or omit afterprint.
    if (document.title === title) fallback = window.setTimeout(restore, 60_000);
  } catch (error) {
    restore();
    throw error;
  }

  return restore;
}
