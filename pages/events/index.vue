<template>
  <div class="bg-stone-100 min-h-screen">
    <NavBar solid />
    <main class="container mx-auto px-4 sm:px-6 lg:px-8 pt-28 md:pt-32 pb-16">
      <div class="max-w-4xl mx-auto">
        <div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 mb-5">
          <div>
            <p class="text-xs font-semibold uppercase tracking-widest text-amber-800 mb-1">Events</p>
            <h1 class="text-2xl sm:text-3xl font-serif font-bold text-stone-800">What's coming up</h1>
          </div>
          <p class="flex flex-wrap items-center gap-2 text-sm text-stone-700">
            <span>Add to your calendar:</span>
            <a :href="googleSubscribe" target="_blank" rel="noopener noreferrer" :class="softBtn">Google</a>
            <a :href="webcal" :class="softBtn">Apple / Outlook</a>
          </p>
        </div>

        <!-- One soft card holds the toolbar, the current view and the legend -->
        <div class="bg-amber-50 rounded-3xl border border-stone-200 shadow-sm p-3 sm:p-5">
          <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 mb-4">
            <div class="flex items-center gap-2 min-h-[36px]">
              <template v-if="paged">
                <button type="button" :class="roundBtn" :aria-label="`Previous ${view}`" @click="step(-1)">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.25" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M15 5l-7 7 7 7" /></svg>
                </button>
                <button type="button" :class="roundBtn" :aria-label="`Next ${view}`" @click="step(1)">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.25" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" /></svg>
                </button>
              </template>
              <h2 class="font-serif font-bold text-lg sm:text-xl text-stone-800" :class="{ 'ml-2': paged }">{{ title }}</h2>
            </div>

            <div role="tablist" aria-label="Change view" class="flex w-full sm:w-auto gap-0.5 p-[3px] rounded-full bg-stone-200">
              <button
                v-for="v in VIEWS"
                :key="v.id"
                type="button"
                role="tab"
                :aria-selected="view === v.id"
                class="flex-1 sm:flex-none min-h-[32px] px-4 rounded-full text-sm font-semibold"
                :class="view === v.id ? 'bg-stone-800 text-amber-50' : 'text-stone-800 hover:bg-stone-300'"
                @click="view = v.id"
              >
                {{ v.label }}
              </button>
            </div>
          </div>

          <!-- Filters: collapsed to one line until opened, so the calendar stays compact -->
          <div class="mb-4">
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" :class="softBtn" :aria-expanded="showFilters" @click="showFilters = !showFilters">
                Filters<template v-if="activeCount"> · {{ activeCount }}</template>
              </button>
              <button v-if="activeCount" type="button" class="min-h-[36px] px-3 rounded-full text-sm font-semibold text-stone-700 hover:bg-stone-200" @click="clearFilters">Clear</button>
              <span v-if="activeCount" class="text-sm text-stone-700">{{ shownCount }} {{ shownCount === 1 ? 'event' : 'events' }}</span>
            </div>

            <div v-if="showFilters" class="mt-3 rounded-2xl bg-white/70 border border-stone-200 p-3 sm:p-4 flex flex-col gap-3">
              <div v-if="view === 'list'" class="flex flex-wrap items-end gap-3">
                <label class="text-xs font-semibold uppercase tracking-widest text-amber-800">
                  From
                  <input v-model="filters.from" type="date" :class="dateInput" />
                </label>
                <label class="text-xs font-semibold uppercase tracking-widest text-amber-800">
                  To
                  <input v-model="filters.to" type="date" :min="filters.from" :class="dateInput" />
                </label>
                <button type="button" :class="pill(!filters.from && !filters.to)" :aria-pressed="!filters.from && !filters.to" @click="filters.from = filters.to = ''">All time</button>
                <button type="button" :class="pill(filters.from === today && !filters.to)" :aria-pressed="filters.from === today && !filters.to" @click="(filters.from = today), (filters.to = '')">Upcoming</button>
              </div>
              <div v-for="g in groups" :key="g.key">
                <p class="text-xs font-semibold uppercase tracking-widest text-amber-800 mb-1.5">{{ g.label }}</p>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="o in g.options"
                    :key="o"
                    type="button"
                    :class="pill(filters[g.key].includes(o))"
                    :aria-pressed="filters[g.key].includes(o)"
                    @click="toggle(g.key, o)"
                  >
                    {{ o }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <p v-if="error" role="alert" class="mb-4 text-sm text-stone-700">The calendar could not be loaded right now. Please try again shortly.</p>

          <!-- Month: FullCalendar grid, re-created when the month changes -->
          <ClientOnly v-if="view === 'month'">
            <div @mouseover="onMonthOver" @mouseout="onMonthOut" @click.capture="onMonthClick">
              <FullCalendar :key="cursor.slice(0, 7)" :options="monthOptions" class="br-calendar" />
            </div>
            <template #fallback>
              <p class="text-stone-700 py-12 text-center">Loading the calendar…</p>
            </template>
          </ClientOnly>

          <!-- Week: one column per day (rows on a phone), events as cards -->
          <div v-else-if="view === 'week'" class="grid grid-cols-1 md:grid-cols-7 gap-2">
            <div
              v-for="day in weekDays"
              :key="day.date"
              class="rounded-2xl p-2 flex md:flex-col gap-2 md:min-h-[9rem]"
              :class="[day.date === today ? 'bg-amber-100' : 'bg-white/60', { 'hidden md:flex': !day.events.length }]"
            >
              <div class="w-12 md:w-auto shrink-0 text-center md:pb-1">
                <div class="text-[0.6875rem] font-semibold uppercase tracking-widest text-amber-800">{{ day.weekday }}</div>
                <div class="font-serif font-bold text-lg text-stone-800 leading-tight">{{ day.number }}</div>
              </div>
              <div class="flex-1 flex flex-col gap-2 min-w-0">
                <NuxtLink
                  v-for="e in day.events"
                  :key="e.slug"
                  :to="`/events/${e.slug}`"
                  class="block rounded-xl px-3 py-2 md:px-2 shadow-sm border transition-shadow hover:shadow-md"
                  :class="e.source === 'community' ? 'bg-amber-200 border-amber-300' : 'bg-white border-stone-200'"
                >
                  <div class="text-xs font-semibold text-amber-900">{{ e.time }}</div>
                  <div class="font-serif font-bold text-sm md:text-[0.8125rem] text-stone-800 leading-snug hyphens-auto">{{ e.title }}</div>
                  <div class="text-xs text-stone-700 truncate">{{ e.location }}</div>
                  <div v-if="e.soldOut" class="mt-1.5 w-fit max-w-full px-2 py-0.5 rounded-full bg-stone-900 text-amber-50 text-[0.625rem] leading-4 font-bold uppercase tracking-wider whitespace-nowrap">Sold out</div>
                </NuxtLink>
              </div>
            </div>
            <p v-if="!weekDays.some((d) => d.events.length)" class="md:hidden text-stone-700 text-center py-6">Nothing scheduled this week.</p>
          </div>

          <!-- List: events in the chosen date range, grouped under a tinted row per day -->
          <div v-else class="rounded-2xl overflow-hidden border border-stone-200 bg-white/60">
            <p v-if="!listed.length" class="text-stone-700 text-center py-8">{{ activeCount ? 'No events match these filters.' : 'Nothing scheduled yet.' }}</p>
            <template v-for="day in listDays" :key="day.date">
              <div
                class="flex justify-between gap-4 px-4 py-2 text-sm font-semibold text-amber-900"
                :class="day.date === today ? 'bg-amber-200' : 'bg-amber-100/70'"
              >
                <span>{{ day.label }}</span>
                <span class="text-xs uppercase tracking-widest self-center">{{ day.date === today ? 'Today' : day.weekday }}</span>
              </div>
              <NuxtLink
                v-for="e in day.events"
                :key="e.slug"
                :to="`/events/${e.slug}`"
                class="flex items-center gap-3 px-4 py-2.5 border-t border-stone-200 hover:bg-amber-50 transition-colors"
              >
                <span class="w-12 shrink-0 text-sm font-semibold text-stone-800">{{ e.time }}</span>
                <span class="w-2.5 h-2.5 shrink-0 rounded-full" :class="e.source === 'community' ? 'bg-amber-600' : 'bg-stone-800'" aria-hidden="true" />
                <span class="min-w-0 flex-1 font-serif font-bold text-stone-800 truncate">{{ e.title }}</span>
                <span v-if="e.soldOut" :class="soldBadge">Sold out</span>
                <span class="hidden sm:block shrink-0 text-sm text-stone-700">{{ e.location }}</span>
              </NuxtLink>
            </template>
          </div>

          <div class="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-stone-700">
            <span class="flex items-center gap-2"><span class="w-3 h-3 rounded-full bg-stone-800" aria-hidden="true" />Brothers Rising</span>
            <span class="flex items-center gap-2"><span class="w-3 h-3 rounded-full bg-amber-600" aria-hidden="true" />Community event</span>
          </div>
        </div>
      </div>
    </main>

    <!-- Month view preview: follows the mouse on a computer; on a touch screen the first tap shows it and tapping it opens the event -->
    <NuxtLink
      v-if="preview"
      :to="`/events/${preview.e.slug}`"
      class="br-preview fixed z-40 w-64 rounded-2xl bg-stone-50 border border-stone-200 shadow-lg p-4 text-left"
      :class="{ 'pointer-events-none': !touch }"
      :style="{ left: `${preview.x}px`, top: `${preview.y}px`, transform: preview.above ? 'translateY(-100%)' : 'none' }"
    >
      <p class="text-xs font-semibold uppercase tracking-widest text-amber-800">{{ preview.e.weekdayLong }} {{ preview.e.number }} {{ preview.e.month }} · {{ preview.e.time }}</p>
      <p class="font-serif font-bold text-lg text-stone-800 leading-snug mt-1">{{ preview.e.title }}</p>
      <p class="text-sm text-stone-700">{{ preview.e.location }}<template v-if="preview.e.source === 'community'"> · {{ preview.e.organiser }}</template></p>
      <p v-if="preview.e.summary" class="text-sm text-stone-700 mt-2">{{ preview.e.summary }}</p>
      <p class="mt-3 flex items-center justify-between gap-2">
        <span class="text-amber-800 font-semibold text-xs uppercase tracking-wide">{{ touch ? 'Tap to view details' : 'Click to view details' }}</span>
        <span v-if="preview.e.soldOut" :class="soldBadge">Sold out</span>
      </p>
    </NuxtLink>
    <Footer />
  </div>
</template>

<script setup lang="ts">
import FullCalendar from '@fullcalendar/vue3'
import dayGridPlugin from '@fullcalendar/vue3/daygrid'
import classicThemePlugin from '@fullcalendar/vue3/themes/classic'
import '@fullcalendar/vue3/skeleton.css'
import '@fullcalendar/vue3/themes/classic/theme.css'

useHead({
  title: 'Events | Brothers Rising',
  meta: [{ name: 'description', content: 'Upcoming Brothers Rising circles, gatherings and community events. Subscribe to keep your own calendar up to date.' }]
})

const VIEWS = [
  { id: 'month', label: 'Month' },
  { id: 'week', label: 'Week' },
  { id: 'list', label: 'List' }
] as const
type View = (typeof VIEWS)[number]['id']

const softBtn = 'inline-flex items-center min-h-[36px] px-4 rounded-full bg-white border border-stone-300 hover:border-stone-500 text-stone-800 font-semibold text-sm transition-colors'
const dateInput = 'block mt-1 min-h-[36px] px-3 rounded-full border border-stone-300 bg-white text-sm font-normal normal-case tracking-normal text-stone-800'
const soldBadge = 'inline-block shrink-0 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-stone-900 text-amber-50 text-[0.6875rem] font-bold uppercase tracking-widest'
const pill = (on: boolean) =>
  `min-h-[32px] px-3.5 rounded-full text-sm font-semibold border ${on ? 'bg-stone-800 border-stone-800 text-amber-50' : 'bg-white border-stone-300 text-stone-800 hover:border-stone-500'}`
const roundBtn = 'w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-full bg-white text-stone-800 shadow-sm border border-stone-200 hover:bg-stone-100'

const { data: events, error } = await useFetch<any[]>('/api/events', { default: () => [] })

const feed = `${useRuntimeConfig().public.siteUrl}/calendar.ics`.replace(/^https?:/, 'webcal:')
const webcal = feed
const googleSubscribe = `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(feed)}`

// All dates here are South African calendar days as 'YYYY-MM-DD' strings, handled as UTC so the visitor's timezone never shifts them.
const utc = (day: string) => new Date(`${day}T00:00:00Z`)
const iso = (d: Date) => d.toISOString().slice(0, 10)
const addDays = (day: string, n: number) => iso(new Date(utc(day).getTime() + n * 864e5))
const mondayOf = (day: string) => addDays(day, -((utc(day).getUTCDay() + 6) % 7))
const fmt = (day: string, opts: Intl.DateTimeFormatOptions) => utc(day).toLocaleDateString('en-GB', { ...opts, timeZone: 'UTC' })

const now = useState('events-now', () => Date.now())
const today = iso(new Date(now.value + 2 * 3600e3))

// A phone opens on the list; wider screens on the month. Decided after mount so server and client render the same HTML.
const view = ref<View>('month')
onMounted(() => {
  if (window.innerWidth < 640) view.value = 'list'
})

const cursor = ref(today) // any day inside the month or week being shown
const paged = computed(() => view.value === 'month' || view.value === 'week')

function step(dir: number) {
  if (view.value === 'week') cursor.value = addDays(cursor.value, 7 * dir)
  else {
    const d = utc(`${cursor.value.slice(0, 7)}-01`)
    d.setUTCMonth(d.getUTCMonth() + dir)
    cursor.value = iso(d)
  }
}

// Each event with the display pieces the views need. `start` is local time, e.g. 2026-12-02T18:30:00+02:00.
const items = computed(() =>
  (events.value || []).map((e) => {
    const date = e.start.slice(0, 10)
    return {
      ...e,
      date,
      time: e.start.slice(11, 16),
      weekday: fmt(date, { weekday: 'short' }),
      weekdayLong: fmt(date, { weekday: 'long' }),
      number: fmt(date, { day: 'numeric' }),
      month: fmt(date, { month: 'short' })
    }
  })
)
// Filters. Organiser, type and area narrow every view; the date range applies to the list only.
type Group = 'organisers' | 'tags' | 'areas'
const showFilters = ref(false)
const filters = reactive({ organisers: [] as string[], tags: [] as string[], areas: [] as string[], from: today, to: '' })
const toggle = (key: Group, value: string) => {
  const list = filters[key]
  list.includes(value) ? list.splice(list.indexOf(value), 1) : list.push(value)
}
const clearFilters = () => Object.assign(filters, { organisers: [], tags: [], areas: [], from: today, to: '' })

const inRange = (e: { date: string }) => (!filters.from || e.date >= filters.from) && (!filters.to || e.date <= filters.to)
// Within a group any selected option matches; across groups all must match.
const matches = (e: any) =>
  (!filters.organisers.length || filters.organisers.includes(e.organiser)) &&
  (!filters.tags.length || e.tags.some((t: string) => filters.tags.includes(t))) &&
  (!filters.areas.length || filters.areas.includes(e.area))

const filtered = computed(() => items.value.filter(matches))
const listed = computed(() => filtered.value.filter(inRange))
const shownCount = computed(() => (view.value === 'list' ? listed.value.length : filtered.value.length))
const activeCount = computed(
  () => filters.organisers.length + filters.tags.length + filters.areas.length + (filters.from !== today || filters.to ? 1 : 0)
)

const distinct = (values: string[]) => [...new Set(values.filter(Boolean))].sort()
const groups = computed(() =>
  [
    { key: 'organisers' as Group, label: 'Organiser', options: distinct(items.value.map((e) => e.organiser)) },
    { key: 'tags' as Group, label: 'Type', options: EVENT_TAGS.filter((t) => items.value.some((e) => e.tags.includes(t))) },
    // Only areas that have an event in the chosen date range (every area when the range is "all time").
    { key: 'areas' as Group, label: 'Area', options: distinct([...items.value.filter(inRange).map((e) => e.area), ...filters.areas]) }
  ].filter((g) => g.options.length)
)

// Listed events grouped by day.
const listDays = computed(() => {
  const days: { date: string; label: string; weekday: string; events: any[] }[] = []
  for (const e of listed.value) {
    if (days.at(-1)?.date !== e.date) {
      days.push({ date: e.date, label: fmt(e.date, { day: 'numeric', month: 'long', year: 'numeric' }), weekday: e.weekdayLong, events: [] })
    }
    days.at(-1)!.events.push(e)
  }
  return days
})

const weekDays = computed(() => {
  const monday = mondayOf(cursor.value)
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i)
    return { date, weekday: fmt(date, { weekday: 'short' }), number: fmt(date, { day: 'numeric' }), events: filtered.value.filter((e) => e.date === date) }
  })
})

const title = computed(() => {
  if (view.value === 'month') return fmt(cursor.value, { month: 'long', year: 'numeric' })
  if (view.value === 'week') {
    const monday = mondayOf(cursor.value)
    return `${fmt(monday, { day: 'numeric', month: 'short' })} – ${fmt(addDays(monday, 6), { day: 'numeric', month: 'short', year: 'numeric' })}`
  }
  return 'Upcoming'
})

// Month view preview card.
const preview = ref<null | { e: any; x: number; y: number; above: boolean }>(null)
const touch = ref(false)
function showPreview(el: HTMLElement, slug: string) {
  const e = items.value.find((i) => i.slug === slug)
  if (!e) return
  const r = el.getBoundingClientRect()
  const width = 256
  const above = r.bottom + 220 > window.innerHeight // not enough room below: open upwards
  preview.value = {
    e,
    x: Math.min(Math.max(8, r.left + r.width / 2 - width / 2), window.innerWidth - width - 8),
    y: above ? r.top - 8 : r.bottom + 8,
    above
  }
}
const hidePreview = () => (preview.value = null)

// The month grid's event pills are plain links, so the preview hangs off ordinary mouse and click events on its wrapper.
const pillOf = (ev: Event) => (ev.target as HTMLElement).closest?.<HTMLAnchorElement>('a[href^="/events/"]') ?? null
const slugOf = (pill: HTMLAnchorElement) => pill.getAttribute('href')!.split('/').pop()!
function onMonthOver(ev: MouseEvent) {
  const pill = pillOf(ev)
  if (pill && !touch.value) showPreview(pill, slugOf(pill))
}
function onMonthOut(ev: MouseEvent) {
  const pill = pillOf(ev)
  if (pill && !touch.value && !pill.contains(ev.relatedTarget as Node)) hidePreview()
}
function onMonthClick(ev: MouseEvent) {
  const pill = pillOf(ev)
  // Touch: the first tap previews; a second tap on the pill, or a tap on the preview, opens the event.
  if (pill && touch.value && preview.value?.e.slug !== slugOf(pill)) {
    ev.preventDefault()
    ev.stopPropagation()
    showPreview(pill, slugOf(pill))
  }
}
onMounted(() => {
  touch.value = window.matchMedia('(hover: none)').matches
  // On a touch screen, a tap anywhere but the preview or an event closes it; scrolling always does.
  const onDown = (ev: Event) => {
    const t = ev.target as HTMLElement
    if (touch.value && !t.closest?.('.br-preview') && !t.closest?.('.br-calendar a')) hidePreview()
  }
  document.addEventListener('pointerdown', onDown)
  window.addEventListener('scroll', hidePreview, { passive: true })
  onUnmounted(() => {
    document.removeEventListener('pointerdown', onDown)
    window.removeEventListener('scroll', hidePreview)
  })
})
watch([view, cursor], hidePreview)

const monthOptions = computed(() => ({
  plugins: [classicThemePlugin, dayGridPlugin],
  initialView: 'dayGridMonth',
  initialDate: cursor.value,
  headerToolbar: false as const, // the toolbar above is ours
  // Event times arrive as South African local time; with a named zone and no timezone plugin the calendar shows them as written.
  timeZone: 'Africa/Johannesburg',
  firstDay: 1,
  height: 'auto',
  eventDisplay: 'block',
  displayEventTime: false, // cells are narrow: title only
  dayMaxEvents: 2,
  events: filtered.value.map((e) => ({
    title: e.soldOut ? `Sold out · ${e.title}` : e.title,
    start: e.start,
    end: e.end,
    url: `/events/${e.slug}`,
    // Brothers Rising events are dark stone pills; community events are amber.
    color: e.source === 'community' ? '#d97706' : '#292524',
    contrastColor: e.source === 'community' ? '#1c1917' : '#fffbeb'
  }))
}))
</script>

<style>
/* FullCalendar's classic theme, recoloured to the site's stone and amber palette (replaces its palette.css). */
.br-calendar {
  --fc-classic-button: transparent;
  --fc-classic-button-border: transparent;
  --fc-classic-button-strong: #292524;
  --fc-classic-button-strong-border: #292524;
  --fc-classic-button-outline: #b45309;
  --fc-classic-button-foreground: #292524;
  --fc-classic-primary: #292524;
  --fc-classic-primary-foreground: #fffbeb;
  --fc-classic-event: #292524;
  --fc-classic-event-contrast: #fffbeb;
  --fc-classic-background-event: #b45309;
  --fc-classic-background-event-opacity: 15%;
  --fc-classic-background-event-foreground-opacity: 50%;
  --fc-classic-highlight: #fde68a66;
  --fc-classic-today: #fde68a66;
  --fc-classic-now: #b45309;
  --fc-classic-small-dot-width: 8px;
  --fc-classic-large-dot-width: 10px;
  --fc-classic-background: transparent;
  --fc-classic-faint: #0000000a;
  --fc-classic-muted: #0000000f;
  --fc-classic-strong: #00000024;
  --fc-classic-foreground: #292524;
  --fc-classic-faint-foreground: #78716c;
  --fc-classic-muted-foreground: #57534e;
  --fc-classic-border: #e7e5e4;
  --fc-classic-strong-border: #d6d3d1;
  font-size: 0.875rem;
}
/* The theme's class names are generated, so the extra rules hook onto roles and data attributes instead. */

/* Grid: hairlines only, rounded outer edge. */
.br-calendar [role='table'] {
  border-radius: 1rem;
  overflow: hidden;
  background-color: #ffffff99;
}
/* FullCalendar sizes rows from the grid's width; pin them so the month stays an at-a-glance overview. */
.br-calendar [role='row']:has(> [role='cell'][data-date]) {
  flex-basis: 4.75rem !important;
  min-height: 4.75rem;
}
@media (max-width: 640px) {
  .br-calendar [role='row']:has(> [role='cell'][data-date]) {
    flex-basis: 3.25rem !important;
    min-height: 3.25rem;
  }
}
.br-calendar [role='columnheader'] {
  padding-block: 0.35rem;
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #92400e;
}
.br-calendar a[href^='/events/'] {
  border-radius: 9999px;
  padding-inline: 0.5rem;
  font-weight: 600;
}
</style>
