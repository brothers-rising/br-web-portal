<template>
  <div class="mt-12 md:mt-16">
    <div class="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 mb-6">
      <h3 class="text-xl sm:text-2xl font-serif font-bold text-stone-800">Featured</h3>
      <div role="tablist" aria-label="Which events" class="flex gap-0.5 p-[3px] rounded-full bg-stone-200">
        <button
          v-for="t in TABS"
          :key="t.id"
          type="button"
          role="tab"
          :aria-selected="tab === t.id"
          class="min-h-[32px] px-4 rounded-full text-sm font-semibold"
          :class="tab === t.id ? 'bg-stone-800 text-amber-50' : 'text-stone-800 hover:bg-stone-300'"
          @click="tab = t.id"
        >
          {{ t.label }}
        </button>
      </div>
    </div>

    <p v-if="!cards.length" class="text-center text-stone-600 py-6">
      {{ tab === 'upcoming' ? 'Nothing scheduled right now. Check back soon.' : 'No past events yet.' }}
    </p>
    <div v-else class="flex items-center gap-2">
      <button type="button" :class="roundBtn" class="hidden sm:inline-flex" aria-label="Previous events" @click="slide(-1)">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.25" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M15 5l-7 7 7 7" /></svg>
      </button>
      <!-- Swipe on a phone, arrows on a computer; few cards sit centred -->
      <div ref="track" class="featured-track flex-1 flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth py-2 px-1" :class="{ 'sm:justify-center': cards.length < 3 }">
        <div v-for="c in cards" :key="c.link" class="snap-center shrink-0 w-[80%] sm:w-72 flex">
          <FeaturedCard :title="c.title" :subtitle="c.subtitle" :link="c.link" />
        </div>
      </div>
      <button type="button" :class="roundBtn" class="hidden sm:inline-flex" aria-label="More events" @click="slide(1)">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.25" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" /></svg>
      </button>
    </div>

    <p class="text-center mt-6">
      <NuxtLink to="/events" class="inline-flex items-center min-h-[44px] px-6 rounded-full bg-stone-800 hover:bg-stone-900 text-amber-50 font-semibold text-sm uppercase tracking-wide transition-colors">
        See all events
      </NuxtLink>
    </p>
  </div>
</template>

<script setup lang="ts">
const TABS = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past' }
] as const
const tab = ref<'upcoming' | 'past'>('upcoming')
const roundBtn = 'w-9 h-9 shrink-0 items-center justify-center rounded-full bg-white text-stone-800 shadow-sm border border-stone-200 hover:bg-stone-100'

const { data: events } = await useFetch<any[]>('/api/events', { default: () => [] })
const now = useState('featured-now', () => Date.now())

const day = (start: string) =>
  new Date(`${start.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })

const cards = computed(() => {
  const all = (events.value || []).map((e) => ({
    title: e.title,
    subtitle: `${day(e.start)} | ${e.organiser}`,
    link: `/events/${e.slug}`,
    past: new Date(e.end).getTime() < now.value
  }))
  if (tab.value === 'past') return all.filter((c) => c.past).reverse() // most recent first
  // The retreat has its own page and no date yet, so it is pinned to the end of the upcoming cards.
  return [...all.filter((c) => !c.past), { title: "Conscious Men's Retreat", subtitle: 'TBC | Waterfall Farm', link: '/retreat', past: false }]
})

const track = ref<HTMLElement>()
const slide = (dir: number) => track.value?.scrollBy({ left: dir * track.value.clientWidth * 0.8, behavior: 'smooth' })
watch(tab, () => track.value?.scrollTo({ left: 0 }))
</script>

<style>
/* Moved by swipe or the arrow buttons, so the scrollbar is hidden. */
.featured-track {
  scrollbar-width: none;
}
.featured-track::-webkit-scrollbar {
  display: none;
}
</style>
