const LISTS = {
  brotherhood: {
    groupKey: 'mailerLiteBrotherhoodGroup',
    subject: "You're on the Brotherhood waiting list",
    message: "We'll keep you posted, and you'll be the first to hear about the Brotherhood online community platform."
  },
  retreat: {
    groupKey: 'mailerLiteRetreatWaitlistGroup',
    subject: "You're on the retreat waiting list",
    message: "We'll keep you posted, and you'll be the first to hear when new retreat dates are confirmed."
  }
} as const

// Letters, spaces, hyphens and apostrophes (straight or curly) only: the name goes into an email anyone can trigger, so no links.
const cleanName = (value: unknown) => String(value ?? '').replace(/[^\p{L}\p{M}'’ -]/gu, '').trim().slice(0, 40)

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  // Hidden field that people never see. Bots fill it in, so pretend it worked and do nothing.
  // ponytail: stops simple bots only; add a Vercel firewall rate limit for targeted abuse.
  if (body?.website) return { success: true }
  const email = String(body?.email ?? '').trim().toLowerCase()
  if (email.length > 254 || !/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(email)) {
    throw createError({ statusCode: 400, message: 'Please enter a valid email address.' })
  }
  const list = body?.list === 'retreat' ? LISTS.retreat : LISTS.brotherhood
  const firstName = cleanName(body?.firstName)

  const config = useRuntimeConfig()
  // Without its own group, a list shares the newsletter group.
  const groupId = config[list.groupKey] || config.mailerLiteNewsletterGroup
  if (!config.mailerLiteApiKey || !groupId) {
    console.error(`Waiting list not configured: MailerLite API key or ${list.groupKey} is missing`)
    throw createError({ statusCode: 500, message: 'The waiting list is not available right now. Please try again later.' })
  }

  try {
    await $fetch('https://connect.mailerlite.com/api/subscribers', {
      method: 'POST',
      headers: { Authorization: `Bearer ${config.mailerLiteApiKey}` },
      body: {
        email,
        groups: [String(groupId)],
        fields: { name: firstName || undefined, last_name: cleanName(body?.lastName) || undefined }
      }
    })
  } catch (err: any) {
    console.error('Waiting list signup failed:', err)
    // MailerLite answers 422 for people who unsubscribed or bounced before; retrying never helps them.
    if (err?.statusCode === 422) {
      throw createError({ statusCode: 422, message: "We couldn't add this email address. Please email brothersrisingsa@gmail.com and we'll add you." })
    }
    throw createError({ statusCode: 502, message: 'We could not add you to the list. Please try again.' })
  }

  try {
    await sendMail({
      to: email,
      subject: list.subject,
      html: `<p>Hi ${escapeHtml(firstName || 'there')},</p><p>You're on the list. ${list.message}</p><p>Cheers, from the Brothers Rising team<br>Come as strangers, leave as part of a connected brotherhood.</p>`,
      // Resend sends a given key once per 24 hours, so repeat submits can't flood an inbox.
      idempotencyKey: `waitlist/${list.groupKey}/${email}`.slice(0, 256)
    })
  } catch (err) {
    console.error('Waiting list confirmation email failed:', (err as any)?.data ?? err) // they are on the list, so still a success
  }

  return { success: true }
})
