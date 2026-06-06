<template>
  <div class="public-site-root">
    <NavBar />
    <main>
      <RouterView />
    </main>
    <FooterSection />
  </div>
</template>

<script setup>
import NavBar        from '@/components/public/NavBar.vue'
import FooterSection from '@/components/public/FooterSection.vue'
import { useFadeIn } from '@/composables/useFadeIn'

useFadeIn()
</script>
