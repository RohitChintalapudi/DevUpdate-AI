const limiters = new Map()

/**
 * Small process-local token bucket. External providers still enforce their own
 * limits; this prevents a single analysis workflow from saturating them.
 */
export function createAiRateLimiter(name, { limit = 20, windowMs = 60_000 } = {}) {
  const key = String(name || 'default')
  if (!limiters.has(key)) limiters.set(key, { tokens: limit, updatedAt: Date.now() })
  const state = limiters.get(key)

  const refill = () => {
    const now = Date.now()
    const elapsed = now - state.updatedAt
    if (elapsed <= 0) return
    const added = Math.floor((elapsed * limit) / windowMs)
    if (added <= 0) return
    state.tokens = Math.min(limit, state.tokens + added)
    state.updatedAt = now
  }

  return async function acquire() {
    for (;;) {
      refill()
      if (state.tokens > 0) {
        state.tokens -= 1
        return
      }
      await new Promise((resolve) => setTimeout(resolve, Math.max(50, Math.ceil(windowMs / limit))))
    }
  }
}

export function resetAiRateLimiters() {
  limiters.clear()
}
