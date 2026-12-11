<template>
  <div class="bg-stone-900 min-h-screen flex flex-col">
    <NavBar />
    <!-- flex-1 keeps the footer at the bottom on tall screens; the gradient keeps the text readable over the photo -->
    <main class="flex-1 bg-cover bg-center px-4 sm:px-6 lg:px-8 pt-28 md:pt-36 pb-20" style="background-image: linear-gradient(rgba(28, 25, 23, 0.55), rgba(28, 25, 23, 0.1)), url('/images/waterfall.jpg')">
      <div class="max-w-md mx-auto text-center rounded-2xl bg-stone-900/70 backdrop-blur-sm p-6 sm:p-8">
        <h1 class="text-3xl sm:text-4xl font-serif font-bold text-amber-50 mb-4">The Brotherhood Online Community</h1>
        <p class="text-stone-300 mb-8">It's coming. Join the waiting list and be the first to hear about the platform.</p>

        <WaitlistForm />
      </div>
    </main>
    <Footer />
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'Join the Brotherhood waiting list - Brothers Rising' })
</script>
