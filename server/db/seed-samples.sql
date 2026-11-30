-- Placeholder events for the next two weeks, so the calendar views can be judged with content in them.
-- Dates are relative to today (South African time). Safe to re-run: it replaces the previous samples.
-- To remove them:  delete from events where slug like 'sample-%'
delete from events where slug like 'sample-%';

with today as (
  select date_trunc('day', now() at time zone 'Africa/Johannesburg') as d
)
insert into events (slug, title, status, source, starts_at, ends_at, location, hero_image_url, cta_mode, external_url, blocks)
select
  'sample-' || s.slug,
  s.title,
  'published',
  s.source,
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
  ('sunrise-hike',     'Sunrise Hike',            'own',       1,  interval '6 hours',            interval '9 hours',             'Lion''s Head',   '/images/mountain-summit-group-hike-aerial-view.jpg'),
  ('brothers-circle-1','Brothers Circle',         'own',       2,  interval '18 hours 30 minutes', interval '20 hours 30 minutes', 'Cape Town',      '/images/ignite-the-warrior-2025-outdoor-circle-gathering.jpg'),
  ('breathwork',       'Breathwork & Ice Bath',   'own',       4,  interval '7 hours',            interval '9 hours',             'Camps Bay',      '/images/retreat-yourself-outdoor-yoga-movement-class.jpg'),
  ('mens-sauna',       'Men''s Sauna Social',     'community', 4,  interval '18 hours',           interval '20 hours',            'Sea Point',      '/images/retreat-yourself-group-embrace-unity-back-view.jpg'),
  ('fire-night',       'Fire Night',              'own',       5,  interval '18 hours',           interval '21 hours',            'Noordhoek',      '/images/ignite-the-warrior-2025-fire-circle-seated-gathering.jpg'),
  ('sea-swim',         'Sunday Sea Swim',         'community', 6,  interval '8 hours',            interval '9 hours 30 minutes',  'Clifton 4th',    '/images/hilltop-circle-gathering-ocean-view.jpeg'),
  ('boxing',           'Boxing & Movement',       'own',       8,  interval '17 hours 30 minutes', interval '19 hours',            'Woodstock',      '/images/ignite-the-warrior-2025-boxing-training-closeup.jpg'),
  ('open-circle',      'Open Circle for New Men', 'own',       9,  interval '18 hours 30 minutes', interval '20 hours 30 minutes', 'Cape Town',      '/images/retreat-yourself-circle-discussion-under-tent.jpg'),
  ('fathers-talk',     'Fatherhood Talk',         'community', 10, interval '19 hours',           interval '20 hours 30 minutes', 'Observatory',    '/images/brothers-rising-nature-circle-unity-banner.jpg'),
  ('day-immersion',    'One-Day Immersion',       'own',       12, interval '9 hours',            interval '17 hours',            'Constantia',     '/images/ignite-the-warrior-2025-play.jpg'),
  ('potluck',          'Potluck Braai',           'own',       13, interval '13 hours',           interval '16 hours',            'Hout Bay',       '/images/ignite-the-warrior-2025-group-photo-pool-celebration.jpg')
) as s(slug, title, source, day_offset, starts, ends, location, image);
