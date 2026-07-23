import crypto from 'node:crypto'
import nodemailer from 'nodemailer'

const configured = Boolean(process.env.SMTP_HOST)

const transport = configured
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    })
  : null

function appUrl(pathname: string) {
  return `${process.env.APP_URL ?? ''}${pathname}`
}

// Table-based layout with inline styles throughout — the only markup style
// that renders consistently across Gmail/Outlook/Apple Mail. Colors are
// pulled straight from src/index.css's brand tokens so the email reads as
// the same product as the site, not a generic transactional template.
//
// Deliverability notes (kept here since they're non-obvious and easy to
// accidentally regress): a real <head> with charset avoids mojibake on
// the curly apostrophes below (garbled text reads as spammy to filters);
// the hidden preheader controls the inbox preview snippet instead of
// leaking raw HTML; plain accent bar (no external images) avoids the
// "remote image / tracking pixel" penalty some filters apply.
function emailLayout({
  preheader,
  heading,
  intro,
  ctaText,
  ctaLink,
  note,
}: {
  preheader: string
  heading: string
  intro: string
  ctaText: string
  ctaLink: string
  note: string
}) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${heading}</title>
  </head>
  <body style="margin:0; padding:0; background-color:#0A0A0D;">
    <div style="display:none; max-height:0; overflow:hidden; opacity:0; mso-hide:all;">${preheader}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#0A0A0D; padding:40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" style="max-width:480px;" cellpadding="0" cellspacing="0">
            <tr>
              <td style="padding-bottom:24px;" align="center">
                <table role="presentation" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="width:28px; height:28px; border-radius:7px; background-color:#6C6FF5; font-family:Helvetica,Arial,sans-serif; font-size:15px; font-weight:700; color:#FFFFFF; text-align:center; vertical-align:middle;">C</td>
                    <td style="padding-left:10px; font-family:Helvetica,Arial,sans-serif; font-size:15px; font-weight:700; letter-spacing:0.5px; color:#F1F1F4;">CyberLabs</td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="background-color:#191921; border:1px solid #26262F; border-top:3px solid #6C6FF5; border-radius:12px; padding:36px 32px;">
                <h1 style="margin:0 0 14px; font-family:Helvetica,Arial,sans-serif; font-size:21px; font-weight:700; color:#F1F1F4;">${heading}</h1>
                <p style="margin:0 0 28px; font-family:Helvetica,Arial,sans-serif; font-size:15px; line-height:1.6; color:#8D8D98;">${intro}</p>
                <table role="presentation" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="border-radius:8px; background-color:#6C6FF5;">
                      <a href="${ctaLink}" style="display:inline-block; padding:13px 28px; font-family:Helvetica,Arial,sans-serif; font-size:15px; font-weight:700; color:#FFFFFF; text-decoration:none; border-radius:8px;">${ctaText}</a>
                    </td>
                  </tr>
                </table>
                <p style="margin:28px 0 0; font-family:Helvetica,Arial,sans-serif; font-size:12.5px; line-height:1.6; color:#8D8D98;">
                  Or paste this link into your browser:<br>
                  <a href="${ctaLink}" style="color:#6C6FF5; word-break:break-all;">${ctaLink}</a>
                </p>
                <p style="margin:20px 0 0; font-family:Helvetica,Arial,sans-serif; font-size:12.5px; line-height:1.6; color:#8D8D98; border-top:1px solid #26262F; padding-top:16px;">${note}</p>
              </td>
            </tr>
            <tr>
              <td style="padding-top:22px;" align="center">
                <p style="margin:0; font-family:Helvetica,Arial,sans-serif; font-size:12px; color:#5B5B64;">Sent by CyberLabs · 0xnull.site</p>
                <p style="margin:4px 0 0; font-family:Helvetica,Arial,sans-serif; font-size:12px; color:#5B5B64;">This is a one-time transactional email - you're receiving it because this address was used on 0xnull.site.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`
}

// Resend/SES's default auto-generated Message-ID lives on their own domain
// (...@eu-west-1.amazonses.com), not ours — a mismatch with the From:
// domain that several spam classifiers weigh negatively. Stamping our own
// keeps every header consistently on 0xnull.site.
const FROM_DOMAIN = process.env.SMTP_FROM?.match(/@([^\s>]+)/)?.[1] ?? 'localhost'

async function send(to: string, subject: string, text: string, html: string, linkForDevLog: string) {
  if (!transport) {
    // Only reached when no SMTP relay is configured (local/dev) — logging the
    // raw token link here is fine since nothing was actually sent. Logging it
    // unconditionally (including once a real relay is configured) would put a
    // live, unhashed verify/reset token into production logs on every send.
    console.warn(`[mailer] SMTP_HOST is not set — email was NOT actually sent. ${subject} -> ${to}: ${linkForDevLog}`)
    return
  }
  await transport.sendMail({
    from: process.env.SMTP_FROM,
    to,
    subject,
    text,
    html,
    messageId: `<${crypto.randomUUID()}@${FROM_DOMAIN}>`,
  })
}

export async function sendVerifyEmail(to: string, token: string) {
  const link = appUrl(`/verify-email?token=${token}`)
  const html = emailLayout({
    preheader: 'Confirm your email to activate your CyberLabs account.',
    heading: 'Verify your email',
    intro: "Welcome to CyberLabs. Click below to verify your email and activate your account - you'll be signed in automatically once it's done.",
    ctaText: 'Verify email',
    ctaLink: link,
    note: 'This link expires in 24 hours. If you didn’t create a CyberLabs account, you can safely ignore this email.',
  })
  await send(
    to,
    'Verify your CyberLabs email',
    `Welcome to CyberLabs! Verify your email to activate your account: ${link}\n\nThis link expires in 24 hours.`,
    html,
    link,
  )
}

export async function sendResetPasswordEmail(to: string, token: string) {
  const link = appUrl(`/reset-password?token=${token}`)
  const html = emailLayout({
    preheader: 'Reset your CyberLabs password - this link expires in 24 hours.',
    heading: 'Reset your password',
    intro: 'We received a request to reset your CyberLabs password. Click below to choose a new one.',
    ctaText: 'Reset password',
    ctaLink: link,
    note: 'This link expires in 24 hours. If you didn’t request a password reset, you can safely ignore this email - your password won’t change.',
  })
  await send(
    to,
    'Reset your CyberLabs password',
    `Reset your CyberLabs password: ${link}\n\nThis link expires in 24 hours. If you didn't request this, ignore this email.`,
    html,
    link,
  )
}

// Sent instead of creating a duplicate account when someone signs up with an
// email that's already registered - keeps the signup response identical
// either way, so the endpoint can't be used to enumerate registered emails.
export async function sendAccountExistsEmail(to: string) {
  const link = appUrl('/forgot-password')
  const html = emailLayout({
    preheader: 'Someone tried to create a CyberLabs account with this email.',
    heading: 'You already have an account',
    intro: 'Someone just tried to sign up for CyberLabs using this email address - you already have an account here. If this was you, reset your password below instead of creating a new account.',
    ctaText: 'Reset password',
    ctaLink: link,
    note: "If this wasn't you, no action is needed - your account is safe and no changes were made.",
  })
  await send(
    to,
    'You already have a CyberLabs account',
    `Someone tried to sign up for CyberLabs with this email, but you already have an account. If this was you, reset your password: ${link}\n\nIf it wasn't you, no action is needed.`,
    html,
    link,
  )
}
