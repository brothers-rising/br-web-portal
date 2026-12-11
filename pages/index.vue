<template>
  <div>
    <NavBar />
    <HeroSection />
    <OfferingsSection />
    <AboutSection />
    <WhoThisIsForSection />
    <OurInvitationSection />
    <section class="py-14 bg-stone-900 text-center px-4">
      <h2 class="text-2xl sm:text-3xl font-serif font-bold text-amber-50 mb-3">The Brotherhood online community is coming</h2>
      <p class="text-stone-300 mb-6">Be the first to hear about the platform.</p>
      <NuxtLink to="/brotherhood" class="inline-block px-8 py-3 bg-amber-600 text-white font-semibold uppercase text-sm tracking-wide rounded hover:bg-amber-700 transition-colors">Join the waiting list</NuxtLink>
    </section>
    <ContactSection />
    <Footer />
  </div>
</template>
