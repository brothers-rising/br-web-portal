import { test } from 'node:test'
import assert from 'node:assert/strict'

// Stand-ins for the Nuxt auto-imports, so no real MailerLite or Resend call is made.
const g = globalThis as any
let groups: { id: string }[] = []
const posted: any[] = []
const mails: any[] = []
g.defineEventHandler = (handler: any) => handler
g.readBody = async (event: any) => event
g.createError = (e: any) => Object.assign(new Error(e.message), e)
g.useRuntimeConfig = () => ({ mailerLiteApiKey: 'k', mailerLiteBrotherhoodGroup: '1', mailerLiteRetreatWaitlistGroup: '2' })
g.escapeHtml = (s: string) => s
g.sendMail = async (mail: any) => void mails.push(mail)
g.$fetch = async (_url: string, options: any) => {
  if (options.method === 'POST') return void posted.push(options.body)
  return { data: { groups } }
}

const { default: signup } = await import('../server/api/waitlist/signup.post.ts')

test('adds to the chosen list and confirms only once', async () => {
  await signup({ email: ' A@b.co ', firstName: 'Sam http://x.y', list: 'retreat' } as any)
  assert.equal(posted[0].email, 'a@b.co')
  assert.deepEqual(posted[0].groups, ['2'])
  assert.equal(mails.length, 1)
  assert.doesNotMatch(mails[0].html, /:\/\/|x\.y/)

  groups = [{ id: '2' }]
  await signup({ email: 'a@b.co', list: 'retreat' } as any)
  assert.equal(mails.length, 1)
})

test('rejects a bad email', async () => {
  await assert.rejects(signup({ email: 'nope' } as any), { statusCode: 400 })
})
