// Add an organiser, or rename one when the body carries `id`.
export default defineEventHandler(async (event) => {
  const b = await readBody(event)
  const name = String(b?.name || '').trim()
  if (!name) throw createError({ statusCode: 400, message: 'A name is required' })
  const sql = useDb()
  try {
    const [row] = b?.id
      ? await sql`update organisers set name = ${name} where id = ${Number(b.id)} returning id, name`
      : await sql`insert into organisers (name) values (${name}) returning id, name`
    if (!row) throw createError({ statusCode: 404, message: 'Organiser not found' })
    return row
  } catch (err: any) {
    if (err?.code === '23505') throw createError({ statusCode: 409, message: `"${name}" is already an organiser` })
    throw err
  }
})
