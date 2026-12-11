<template>
  <div class="bg-stone-900 min-h-screen flex flex-col">
    <NavBar />
    <!-- flex-1 keeps the footer at the bottom on tall screens; the gradient keeps the text readable over the photo -->
    <main class="flex-1 bg-cover bg-center px-4 sm:px-6 lg:px-8 pt-28 md:pt-36 pb-20" style="background-image: linear-gradient(rgba(28, 25, 23, 0.55), rgba(28, 25, 23, 0.1)), url('/images/waterfall.jpg')">
      <div class="max-w-md mx-auto text-center rounded-2xl bg-stone-900/70 backdrop-blur-sm p-6 sm:p-8">
        <h1 class="text-3xl sm:text-4xl font-serif font-bold text-amber-50 mb-4">The Brotherhood Online Community</h1>
        <p class="text-stone-300 mb-8">It's coming. Join the waiting list and be the first to hear about the platform.</p>

        <form v-if="!done" class="text-left space-y-4" @submit.prevent="submit">
          <div>
            <label for="firstName" class="block text-sm font-medium text-amber-200 mb-1">First name</label>
            <input id="firstName" v-model="form.firstName" type="text" required maxlength="40" autocomplete="given-name" :class="input" />
          </div>
          <div>
            <label for="email" class="block text-sm font-medium text-amber-200 mb-1">Email</label>
            <input id="email" v-model="form.email" type="email" required autocomplete="email" :class="input" />
          </div>
          <p v-if="error" role="alert" class="text-red-400 text-sm">{{ error }}</p>
          <button type="submit" :disabled="sending" class="w-full min-h-[48px] px-8 py-3 bg-amber-600 text-white font-semibold uppercase text-sm tracking-wide rounded hover:bg-amber-700 transition-colors disabled:opacity-50">
            {{ sending ? 'Joining…' : 'Join the waiting list' }}
          </button>
          <p class="text-xs text-stone-400">We'll only email you about Brothers Rising. You can unsubscribe at any time.</p>
        </form>

        <div v-else role="status" class="py-8">
          <p class="text-xl text-amber-100 mb-3">You're on the list!</p>
          <p class="text-stone-300">We'll keep you posted, and you'll be the first to hear about the platform.</p>
        </div>
      </div>
    </main>
    <Footer />
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'Join the Brotherhood waiting list - Brothers Rising' })

const input = 'w-full px-4 py-2 rounded bg-stone-800 border border-stone-600 text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent'
const form = reactive({ firstName: '', email: '' })
const sending = ref(false)
const done = ref(false)
const error = ref('')

async function submit() {
  error.value = ''
  sending.value = true
  try {
    await $fetch('/api/waitlist/signup', { method: 'POST', body: { ...form, list: 'brotherhood' } })
    done.value = true
  } catch (err: any) {
    error.value = err.data?.message || 'Something went wrong. Please try again.'
  } finally {
    sending.value = false
  }
}
</script>
