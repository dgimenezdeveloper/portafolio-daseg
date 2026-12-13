/**
 * Rate limit en memoria con ventana deslizante. Alcanza para un solo
 * contenedor; si se escala a varias réplicas, mover a Redis.
 */
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const hits = new Map<string, number[]>();

  return {
    check(key: string, now = Date.now()) {
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      if (recent.length >= limit) {
        hits.set(key, recent);
        return { ok: false as const, retryAfterMs: windowMs - (now - recent[0]) };
      }
      recent.push(now);
      hits.set(key, recent);
      // Limpieza ocasional para que el Map no crezca sin control.
      if (hits.size > 5000) {
        for (const [k, ts] of hits) if (ts.every((t) => now - t >= windowMs)) hits.delete(k);
      }
      return { ok: true as const };
    },
  };
}

export const contactLimiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

/** Detrás de Nginx: `proxy_set_header X-Real-IP $remote_addr;` */
export function clientIp(h: Headers) {
  return (
    h.get("x-real-ip")?.trim() ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}
