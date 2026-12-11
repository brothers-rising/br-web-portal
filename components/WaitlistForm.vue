<template>
  <div>
    <form v-if="!done" class="text-left space-y-4" @submit.prevent="submit">
      <input v-model="form.website" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="hidden" />
      <div>
        <label :for="`${id}-name`" class="block text-sm font-medium text-amber-200 mb-1">First name</label>
        <input :id="`${id}-name`" v-model="form.firstName" type="text" required maxlength="40" autocomplete="given-name" :class="input" />
      </div>
      <div>
        <label :for="`${id}-email`" class="block text-sm font-medium text-amber-200 mb-1">Email</label>
        <input :id="`${id}-email`" v-model="form.email" type="email" required autocomplete="email" :class="input" />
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
</template>

<script setup lang="ts">
const id = useId() // the homepage shows this form twice (section and popup)

const input = 'w-full px-4 py-2 rounded bg-stone-800 border border-stone-600 text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent'
const form = reactive({ firstName: '', email: '', website: '' })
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
