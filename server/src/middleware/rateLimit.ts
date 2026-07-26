import rateLimit from 'express-rate-limit'

// Limits below are sized for many real students sharing one IP (school
// networks, carrier-grade mobile NAT), not just one person - since nginx
// started reporting students' real IPs correctly (see cloudflare-realip.conf),
// these buckets fill up across everyone behind that IP, not per-student. Each
// endpoint is already gated by Turnstile CAPTCHA, which is the real anti-bot
// defense - these IP limits are just a secondary throttle on top of it.
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please wait a few minutes and try again.' },
})

export const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many accounts created from this network. Please try again later.' },
})

export const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "If an account exists for that email, we've sent a reset link." },
})

// Tokens themselves are 256-bit random and hashed at rest, so brute-forcing
// one isn't realistic - these limiters are about throttling automated abuse
// (spamming the endpoint) rather than protecting the token space itself.
export const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please wait a few minutes and try again.' },
})

export const verifyEmailLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please wait a few minutes and try again.' },
})

// Sandbox abuse throttles - apply to the real Docker sandbox (routes/sandbox.ts),
// the scripted Windows shell (routes/winSandbox.ts), and the recon lab's
// attacker containers (routes/reconSandbox.ts). Starting/stopping has a real
// resource cost (spins up a container, or just churn either way) so it gets
// the tighter bucket; exec/check calls are cheap individually but still
// worth capping against a scripted loop.
export const sandboxStartLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many sandbox start/stop attempts. Please wait a few minutes and try again.' },
})

export const sandboxExecLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Slow down - too many commands sent in a short time.' },
})
