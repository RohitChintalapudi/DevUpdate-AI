import assert from 'node:assert/strict'
import test from 'node:test'

import { createAiRateLimiter, resetAiRateLimiters } from '../services/ai/cache/aiRateLimiter.js'

test('steady sub-token requests still receive refilled tokens', async (t) => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'] })
  resetAiRateLimiters()
  t.after(resetAiRateLimiters)

  const acquire = createAiRateLimiter('steady', { limit: 2, windowMs: 1000 })
  await acquire()
  await acquire()

  let granted = 0
  for (let i = 0; i < 5; i += 1) {
    acquire().then(() => { granted += 1 })
    t.mock.timers.tick(180)
    await Promise.resolve()
  }

  assert.ok(granted >= 1)
})
