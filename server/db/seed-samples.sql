-- Placeholder events for the next two weeks, so the calendar views can be judged with content in them.
-- Dates are relative to today (South African time). Safe to re-run: it replaces the previous samples.
-- To remove them:  delete from events where slug like 'sample-%'; delete from organisers where name like 'Sample %'
delete from events where slug like 'sample-%';

insert into organisers (name) values ('Sample Sauna Club'), ('Sample Swim Crew'), ('Sample Dads Group') on conflict (name) do nothing;

with today as (
  select date_trunc('day', now() at time zone 'Africa/Johannesburg') as d
)
insert into events (slug, title, status, source, organiser_id, tags, area, sold_out, starts_at, ends_at, location, hero_image_url, cta_mode, external_url, blocks)
select
  'sample-' || s.slug,
  s.title,
  'published',
  case when o.is_own then 'own' else 'community' end,
  o.id,
  s.tags,
  s.area,
  s.sold_out,
  (today.d + s.day_offset * interval '1 day' + s.starts) at time zone 'Africa/Johannesburg',
  (today.d + s.day_offset * interval '1 day' + s.ends) at time zone 'Africa/Johannesburg',
  s.location,
  s.image,
  'external',
  'https://www.brothersrising.com/#contact',
  jsonb_build_array(
    jsonb_build_object('type', 'hero', 'enabled', true, 'data', jsonb_build_object('subtitle', s.location, 'tagline', 'Sample event for testing the calendar')),
    jsonb_build_object('type', 'intro', 'enabled', true, 'data', jsonb_build_object('lead', 'This is placeholder content.', 'body', '')),
    jsonb_build_object('type', 'description', 'enabled', false, 'data', jsonb_build_object()),
    jsonb_build_object('type', 'provided_bring', 'enabled', false, 'data', jsonb_build_object())
  )
from today, (values
  ('sunrise-hike',     'Sunrise Hike',            'Brothers Rising',   array['Active','Free','Newcomers welcome'], 'City Bowl',         false, 1,  interval '6 hours',             interval '9 hours',             'Lion''s Head', '/images/mountain-summit-group-hike-aerial-view.jpg'),
  ('brothers-circle-1','Brothers Circle',         'Brothers Rising',   array['Circle','Regular'],                  'City Bowl',         false, 2,  interval '18 hours 30 minutes', interval '20 hours 30 minutes', 'Cape Town',    '/images/ignite-the-warrior-2025-outdoor-circle-gathering.jpg'),
  ('breathwork',       'Breathwork & Ice Bath',   'Brothers Rising',   array['Active','Workshop'],                 'Atlantic Seaboard', true,  4,  interval '7 hours',             interval '9 hours',             'Camps Bay',    '/images/retreat-yourself-outdoor-yoga-movement-class.jpg'),
  ('mens-sauna',       'Men''s Sauna Social',     'Sample Sauna Club', array['Social','Regular'],                  'Atlantic Seaboard', false, 4,  interval '18 hours',            interval '20 hours',            'Sea Point',    '/images/retreat-yourself-group-embrace-unity-back-view.jpg'),
  ('fire-night',       'Fire Night',              'Brothers Rising',   array['Circle','Social'],                   'South Peninsula',   false, 5,  interval '18 hours',            interval '21 hours',            'Noordhoek',    '/images/ignite-the-warrior-2025-fire-circle-seated-gathering.jpg'),
  ('sea-swim',         'Sunday Sea Swim',         'Sample Swim Crew',  array['Active','Free','Regular'],           'Atlantic Seaboard', false, 6,  interval '8 hours',             interval '9 hours 30 minutes',  'Clifton 4th',  '/images/hilltop-circle-gathering-ocean-view.jpeg'),
  ('boxing',           'Boxing & Movement',       'Brothers Rising',   array['Active'],                            'City Bowl',         false, 8,  interval '17 hours 30 minutes', interval '19 hours',            'Woodstock',    '/images/ignite-the-warrior-2025-boxing-training-closeup.jpg'),
  ('open-circle',      'Open Circle for New Men', 'Brothers Rising',   array['Circle','Newcomers welcome','Free'], 'City Bowl',         false, 9,  interval '18 hours 30 minutes', interval '20 hours 30 minutes', 'Cape Town',    '/images/retreat-yourself-circle-discussion-under-tent.jpg'),
  ('fathers-talk',     'Fatherhood Talk',         'Sample Dads Group', array['Talk'],                              'Southern Suburbs',  false, 10, interval '19 hours',            interval '20 hours 30 minutes', 'Observatory',  '/images/brothers-rising-nature-circle-unity-banner.jpg'),
  ('day-immersion',    'One-Day Immersion',       'Brothers Rising',   array['Workshop','Retreat'],                'Southern Suburbs',  true,  12, interval '9 hours',             interval '17 hours',            'Constantia',   '/images/ignite-the-warrior-2025-play.jpg'),
  ('potluck',          'Potluck Braai',           'Brothers Rising',   array['Social','Newcomers welcome'],        'South Peninsula',   false, 13, interval '13 hours',            interval '16 hours',            'Hout Bay',     '/images/ignite-the-warrior-2025-group-photo-pool-celebration.jpg')
) as s(slug, title, organiser, tags, area, sold_out, day_offset, starts, ends, location, image)
join organisers o on o.name = s.organiser;
