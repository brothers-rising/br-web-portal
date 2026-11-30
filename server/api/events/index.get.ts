// Published events for the calendar. Times carry the +02:00 offset so the calendar shows South African time.
export default defineEventHandler(async () => {
  // Sold out = marked by an admin, or booked on this site with no tier that is still open and has places left.
  const rows = await useDb()`
    select e.slug, e.title, e.starts_at, e.ends_at, e.location, e.source, e.tags, e.area, e.blocks,
      coalesce(o.name, 'Community') as organiser,
      (e.sold_out or (e.cta_mode <> 'external' and not exists (
        select 1 from ticket_tiers t
        where t.event_id = e.id
          and (t.sales_end is null or t.sales_end > now())
          and t.quantity > coalesce((
            select sum(b.quantity) from orders b
            where b.tier_id = t.id
              and (b.status in ('paid', 'rsvp') or (b.status = 'held' and b.hold_expires_at > now()))
          ), 0)
      ))) as sold_out
    from events e left join organisers o on o.id = e.organiser_id
    where e.status = 'published' order by e.starts_at`
  // A one-line teaser for previews: the intro's opening line, else the hero tagline, else the start of the description.
  const summary = (blocks: any[]) => {
    const data = (type: string) => blocks?.find((b) => b.type === type && b.enabled !== false)?.data ?? {}
    const text = String(data('intro').lead || data('hero').tagline || data('description').text || '').replace(/\s+/g, ' ').trim()
    return text.length > 140 ? `${text.slice(0, 137).trimEnd()}…` : text
  }
  return rows.map((e) => ({
    slug: e.slug,
    title: e.title,
    location: e.location,
    source: e.source,
    organiser: e.organiser,
    tags: e.tags,
    area: e.area,
    soldOut: e.sold_out,
    summary: summary(e.blocks),
    start: `${toSast(e.starts_at)}:00+02:00`,
    end: `${toSast(e.ends_at)}:00+02:00`
  }))
})
