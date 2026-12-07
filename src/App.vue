<script setup>
import { computed, nextTick, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import AppIcon from './components/AppIcon.vue'
import { useContacts } from './stores/contacts.js'
import { notice } from './stores/notice.js'
import { groups } from './lib/contacts.js'

const route = useRoute()
const { contacts, loadError } = useContacts()
const favouriteCount = computed(
  () => contacts.value.filter((contact) => contact.favourite).length,
)
const isList = (filter) =>
  route.name === 'contacts' &&
  (route.query.group || route.query.view || 'all') === filter

function skipToContent() {
  document.getElementById('main-content')?.focus()
}

watch(
  () => route.path,
  async () => {
    document.title = `${route.meta.title || 'Contact book'} · Contact Book`
    await nextTick()
    document.querySelector('main h1')?.focus({ preventScroll: true })
  },
  { immediate: true },
)
</script>

<template>
  <a class="skip-link" href="#main-content" @click.prevent="skipToContent"
    >Skip to content</a
  >
  <div class="app-layout">
    <aside class="sidebar">
      <RouterLink
        :to="{ name: 'contacts' }"
        class="brand"
        aria-label="Contact Book home"
      >
        <span class="brand-mark"><AppIcon name="book" :size="25" /></span>
        <span>contact<span class="brand-dot">.</span></span>
      </RouterLink>
      <div class="sidebar-heading">YOUR ADDRESS BOOK</div>
      <nav class="main-nav" aria-label="Contacts">
        <RouterLink
          :to="{ name: 'contacts' }"
          class="nav-item"
          :class="{ active: isList('all') }"
          :aria-current="isList('all') ? 'page' : undefined"
        >
          <AppIcon name="people" /><span>All contacts</span
          ><span class="nav-count">{{ contacts.length }}</span>
        </RouterLink>
        <RouterLink
          :to="{ name: 'contacts', query: { view: 'favourites' } }"
          class="nav-item"
          :class="{ active: isList('favourites') }"
          :aria-current="isList('favourites') ? 'page' : undefined"
        >
          <AppIcon name="star" /><span>Favourites</span
          ><span class="nav-count">{{ favouriteCount }}</span>
        </RouterLink>
      </nav>
      <div class="sidebar-heading group-heading">GROUPS</div>
      <nav class="group-nav" aria-label="Contact groups">
        <RouterLink
          v-for="group in groups"
          :key="group"
          :to="{ name: 'contacts', query: { group } }"
          class="nav-item"
          :class="{ active: isList(group) }"
          :aria-current="isList(group) ? 'page' : undefined"
        >
          <span class="group-dot" :class="`dot-${group.toLowerCase()}`"></span>
          <span>{{ group }}</span>
          <span class="nav-count">{{
            contacts.filter((contact) => contact.group === group).length
          }}</span>
        </RouterLink>
      </nav>
      <div class="sidebar-bottom">
        <div class="local-note">
          <AppIcon name="shield" :size="22" />
          <div>
            <strong>Just your circle.</strong>
            <p>Saved in this browser,<br />ready when you are.</p>
          </div>
        </div>
        <div class="owner">
          <span class="owner-avatar">RR</span>
          <div>
            <strong>Rishabh Rawat</strong><span>Personal contact book</span>
          </div>
        </div>
      </div>
    </aside>

    <div class="workspace">
      <header class="topbar">
        <span
          >Personal workspace <span class="topbar-slash">/</span>
          <strong>Contacts</strong></span
        ><span class="topbar-note"
          ><AppIcon name="book" :size="16" /> A little more connected.</span
        >
      </header>
      <main id="main-content" tabindex="-1">
        <div v-if="loadError" class="alert error" role="alert">
          {{ loadError }}
        </div>
        <RouterView v-slot="{ Component }"
          ><component
            :is="Component"
            :key="`${route.name}-${route.params.id || ''}`"
        /></RouterView>
      </main>
      <footer class="footer">
        <span>Good connections start with a name.</span
        ><span>Made for your everyday people.</span>
      </footer>
    </div>
  </div>
  <div class="toast-region" role="status" aria-live="polite" aria-atomic="true">
    <div v-if="notice" class="toast"><AppIcon name="check" />{{ notice }}</div>
  </div>
</template>
