import { test } from 'node:test'
import assert from 'node:assert/strict'

// Stand-ins for the Nuxt auto-imports, so no real MailerLite or Resend call is made.
const g = globalThis as any
const posted: any[] = []
const mails: any[] = []
g.defineEventHandler = (handler: any) => handler
g.readBody = async (event: any) => event
g.createError = (e: any) => Object.assign(new Error(e.message), e)
g.useRuntimeConfig = () => ({ mailerLiteApiKey: 'k', mailerLiteNewsletterGroup: '9', mailerLiteRetreatWaitlistGroup: '2' })
g.escapeHtml = (s: string) => s
g.sendMail = async (mail: any) => void mails.push(mail)
g.$fetch = async (_url: string, options: any) => void posted.push(options.body)

const { default: signup } = await import('../server/api/waitlist/signup.post.ts')

test('adds to the chosen list and sends a once-only confirmation', async () => {
  await signup({ email: ' A@b.co ', firstName: 'Sam http://x.y', list: 'retreat' } as any)
  assert.equal(posted[0].email, 'a@b.co')
  assert.deepEqual(posted[0].groups, ['2'])
  assert.equal(mails.length, 1)
  assert.doesNotMatch(mails[0].html, /:\/\/|x\.y/)
  assert.equal(mails[0].idempotencyKey, 'waitlist/mailerLiteRetreatWaitlistGroup/a@b.co')

  // No Brotherhood group configured: falls back to the newsletter group, with its own email.
  await signup({ email: 'a@b.co', list: 'brotherhood' } as any)
  assert.deepEqual(posted[1].groups, ['9'])
  assert.notEqual(mails[1].idempotencyKey, mails[0].idempotencyKey)
})

test('rejects a bad email', async () => {
  await assert.rejects(signup({ email: 'nope' } as any), { statusCode: 400 })
})

test('ignores bots, keeps curly apostrophes and explains a MailerLite refusal', async () => {
  const before = posted.length
  await signup({ email: 'bot@b.co', website: 'spam' } as any)
  assert.equal(posted.length, before)

  await signup({ email: 'd@b.co', firstName: 'D’Angelo' } as any)
  assert.equal(posted.at(-1).fields.name, 'D’Angelo')

  g.$fetch = async () => {
    throw Object.assign(new Error('unsubscribed'), { statusCode: 422 })
  }
  await assert.rejects(signup({ email: 'gone@b.co' } as any), { statusCode: 422, message: /brothersrisingsa@gmail.com/ })
})
