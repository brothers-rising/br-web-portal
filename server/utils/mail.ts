export async function sendMail(mail: {
  to: string
  subject: string
  html: string
  attachments?: { filename: string; content: string }[] // content is base64
  idempotencyKey?: string
}): Promise<void> {
  const { idempotencyKey, ...message } = mail
  const config = useRuntimeConfig()
  if (!config.resendApiKey) throw createError({ statusCode: 500, message: 'RESEND_API_KEY is not set' })
  await $fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.resendApiKey}`, ...(idempotencyKey && { 'Idempotency-Key': idempotencyKey }) },
    body: { from: config.mailFrom, ...message }
  })
}

export const escapeHtml = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
