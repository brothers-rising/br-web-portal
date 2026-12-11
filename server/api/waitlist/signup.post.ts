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

// Letters, spaces, hyphens and apostrophes only: the name goes into an email anyone can trigger, so no links.
const cleanName = (value: unknown) => String(value ?? '').replace(/[^\p{L}\p{M}' -]/gu, '').trim().slice(0, 40)

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const email = String(body?.email ?? '').trim().toLowerCase()
  if (email.length > 254 || !/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(email)) {
    throw createError({ statusCode: 400, message: 'Please enter a valid email address.' })
  }
  const list = body?.list === 'retreat' ? LISTS.retreat : LISTS.brotherhood
  const firstName = cleanName(body?.firstName)

  const config = useRuntimeConfig()
  const groupId = config[list.groupKey]
  if (!config.mailerLiteApiKey || !groupId) {
    console.error(`Waiting list not configured: MailerLite API key or ${list.groupKey} is missing`)
    throw createError({ statusCode: 500, message: 'The waiting list is not available right now. Please try again later.' })
  }

  const api = 'https://connect.mailerlite.com/api/subscribers'
  const headers = { Authorization: `Bearer ${config.mailerLiteApiKey}` }
  let alreadyListed = false
  try {
    // A 404 here just means they are new.
    const existing: any = await $fetch(`${api}/${encodeURIComponent(email)}`, { headers }).catch((err) => {
      if (err?.statusCode === 404) return null
      throw err
    })
    alreadyListed = !!existing?.data?.groups?.some((g: any) => String(g.id) === String(groupId))

    await $fetch(api, {
      method: 'POST',
      headers,
      body: {
        email,
        groups: [String(groupId)],
        fields: { name: firstName || undefined, last_name: cleanName(body?.lastName) || undefined }
      }
    })
  } catch (err) {
    console.error('Waiting list signup failed:', err)
    throw createError({ statusCode: 502, message: 'We could not add you to the list. Please try again.' })
  }

  // One confirmation per list, so repeat submits can't flood an inbox.
  if (!alreadyListed) {
    try {
      await sendMail({
        to: email,
        subject: list.subject,
        html: `<p>Hi ${escapeHtml(firstName || 'there')},</p><p>You're on the list. ${list.message}</p><p>Brothers Rising</p>`
      })
    } catch (err) {
      console.error('Waiting list confirmation email failed:', err) // they are on the list, so still a success
    }
  }

  return { success: true }
})
