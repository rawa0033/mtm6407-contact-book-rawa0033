<script setup>
import { RouterLink } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
defineProps({ contact: Boolean })
</script>

<template>
  <section class="empty-state not-found">
    <span class="empty-icon"><AppIcon name="book" :size="36" /></span>
    <h1 tabindex="-1">
      {{ contact ? 'Contact not found' : 'Page not found' }}
    </h1>
    <p>
      {{
        contact
          ? 'This contact may have been deleted.'
          : 'This page isn’t in your contact book.'
      }}
    </p>
    <RouterLink :to="{ name: 'contacts' }" class="button primary"
      >Back to contacts</RouterLink
    >
  </section>
</template>
