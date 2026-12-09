/**
 * A descricao das tarefas e HTML sanitizado pelo backend. Para busca e
 * contadores usamos apenas o texto; para exibicao usamos o HTML.
 */
export function stripHtml(value: string | null | undefined): string {
  if (!value) return "";
  if (typeof document === "undefined") {
    return value.replace(/<[^>]*>/g, " ");
  }
  const doc = new DOMParser().parseFromString(value, "text/html");
  return doc.body.textContent ?? "";
}

export function textLength(value: string | null | undefined): number {
  return stripHtml(value).replace(/\s+/g, " ").trim().length;
}
