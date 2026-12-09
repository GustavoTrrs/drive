export function decodeToken(token: string): Record<string, unknown> | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;

    // JWT usa base64url (- e _, sem padding); atob só entende base64 padrão.
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const binary = atob(padded);
    const json = decodeURIComponent(
      Array.from(binary, (char) =>
        `%${char.charCodeAt(0).toString(16).padStart(2, "0")}`
      ).join("")
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/** Retorna o instante de expiração do token (em ms desde epoch) ou null se não houver `exp`. */
export function getTokenExpiresAt(token: string): number | null {
  const exp = decodeToken(token)?.exp;
  return typeof exp === "number" ? exp * 1000 : null;
}

export function getUserFromToken(): { name?: string; email?: string } | null {
  const token = localStorage.getItem("access_token");
  if (!token) return null;
  const decoded = decodeToken(token);
  if (!decoded) return null;
  return {
    name: (decoded.name as string) || undefined,
    email: (decoded.email as string) || undefined,
  };
}
