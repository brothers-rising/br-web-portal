<template>
  <section id="brotherhood" class="py-14 md:py-20 bg-stone-900 px-4">
    <div class="max-w-md mx-auto text-center">
      <h2 class="text-2xl sm:text-3xl font-serif font-bold text-amber-50 mb-3">The Brotherhood online community is coming</h2>
      <p class="text-stone-300 mb-6">Join the waiting list and be the first to hear about the platform.</p>
      <WaitlistForm />
    </div>
  </section>

  <button type="button" aria-haspopup="dialog" class="fixed bottom-4 right-4 z-40 min-h-[48px] px-5 rounded-full bg-amber-600 text-white font-semibold text-sm shadow-xl ring-2 ring-white/70 hover:bg-amber-700 transition-colors" @click="popup?.showModal()">
    Join the Brotherhood
  </button>

  <!-- Native dialog: Esc, focus handling and the backdrop come with it -->
  <dialog ref="popup" aria-label="Join the Brotherhood waiting list" class="w-[calc(100%-2rem)] max-w-md rounded-2xl bg-stone-900 p-0 text-center backdrop:bg-black/70" @click.self="popup?.close()">
    <!-- The padding lives here, so only a tap on the backdrop counts as a tap on the dialog itself -->
    <div class="p-6">
      <button type="button" aria-label="Close" class="absolute top-2 right-2 w-10 h-10 text-2xl text-stone-300 hover:text-white" @click="popup?.close()">&times;</button>
      <h2 class="text-2xl font-serif font-bold text-amber-50 mt-4 mb-2">Join the waiting list</h2>
      <p class="text-stone-300 mb-5">Be the first to hear about the Brotherhood online community.</p>
      <WaitlistForm />
    </div>
  </dialog>
</template>

<script setup lang="ts">
const popup = ref<HTMLDialogElement>()
</script>
