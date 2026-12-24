import mongoose from 'mongoose'
import { AppError } from './errors.js'

export function sanitizeText(value, maxLength = 500) {
  if (value === null || value === undefined) return ''
  return String(value)
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength)
}

export function sanitizePath(value) {
  if (typeof value !== 'string' || value.length > 2000) return ''
  const cleaned = value.replace(/\\/g, '/').replace(/\0/g, '')
  if (cleaned.includes('..') || cleaned.startsWith('/')) return ''
  return cleaned
}

export function isValidObjectId(value) {
  return typeof value === 'string' && mongoose.Types.ObjectId.isValid(value)
}

export function requireObjectId(value, label = 'id') {
  if (!isValidObjectId(value)) throw new AppError(`Invalid ${label}.`, 400)
  return value
}

export function optionalObjectId(value, label = 'id') {
  if (value === undefined || value === null || value === '') return undefined
  return requireObjectId(value, label)
}

export function sanitizeError(error) {
  const message = sanitizeText(error?.message || 'Unknown error', 300)
  return message
    .replace(
      /gh[pousr]_[A-Za-z0-9]+|github_pat_[A-Za-z0-9_]+|sk-[A-Za-z0-9_-]{16,}|pcsk_[A-Za-z0-9_-]{16,}|gsk_[A-Za-z0-9]{16,}/g,
      '[redacted]',
    )
    .replace(/(api[_-]?key|password)\s*[:=]\s*['"]?[^'"\s,}]+/gi, '$1=[redacted]')
}

export function mapLimit(items, limit, worker) {
  return new Promise((resolve, reject) => {
    const concurrency = Math.max(1, Math.floor(Number(limit)) || 1)
    const results = new Array(items.length)
    let next = 0
    let running = 0
    let settled = false

    const runNext = () => {
      if (settled) return
      if (next >= items.length) {
        if (running === 0) {
          settled = true
          resolve(results)
        }
        return
      }
      const index = next++
      running++
      Promise.resolve()
        .then(() => worker(items[index], index))
        .then((result) => {
          results[index] = result
        })
        .catch((error) => {
          settled = true
          reject(error)
        })
        .finally(() => {
          running--
          runNext()
        })
    }

    for (let i = 0; i < Math.min(concurrency, items.length); i += 1) runNext()
  })
}

export function withTimeout(promise, ms, message = 'Operation timed out') {
  let timer
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new AppError(message, 504)), ms)
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
}
