// Organisers for the admin: the event editor's dropdown and the organiser list.
export default defineEventHandler(async () => {
  return await useDb()`
    select o.id, o.name, o.is_own, (select count(*) from events e where e.organiser_id = o.id)::int as events
    from organisers o order by o.is_own desc, o.name`
})
