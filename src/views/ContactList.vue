<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import ContactAvatar from '../components/ContactAvatar.vue'
import { useContacts } from '../stores/contacts.js'
import { filterContacts, groups } from '../lib/contacts.js'

const { contacts } = useContacts()
const route = useRoute()
const router = useRouter()
const search = computed({
  get: () => String(route.query.q || ''),
  set: (value) =>
    router.replace({ query: { ...route.query, q: value || undefined } }),
})
const group = computed(() =>
  groups.includes(route.query.group) ? route.query.group : '',
)
const favourites = computed(() => route.query.view === 'favourites')
const title = computed(
  () => group.value || (favourites.value ? 'Favourites' : 'All contacts'),
)
const collection = computed(() =>
  contacts.value.filter(
    (contact) =>
      (!group.value || contact.group === group.value) &&
      (!favourites.value || contact.favourite),
  ),
)
const filteredContacts = computed(() =>
  filterContacts(collection.value, search.value),
)
</script>

<template>
  <section class="page-heading">
    <div>
      <p class="eyebrow">YOUR EVERYDAY CIRCLE</p>
      <h1 tabindex="-1">Contact book<span class="heading-dot">.</span></h1>
      <p class="page-description">All your people. A little closer.</p>
    </div>
    <RouterLink :to="{ name: 'new-contact' }" class="button primary"
      ><AppIcon name="plus" />Add contact</RouterLink
    >
  </section>

  <div class="welcome-banner">
    <div class="banner-illustration" aria-hidden="true">
      <span class="mini-avatar mini-one">M</span
      ><span class="mini-avatar mini-two">A</span
      ><span class="mini-avatar mini-three">N</span
      ><span class="mini-spark">✦</span>
    </div>
    <div>
      <strong>A home for your people.</strong>
      <p>From old friends to new connections, keep the details that matter.</p>
    </div>
    <AppIcon class="banner-book" name="book" :size="50" />
  </div>

  <section class="contacts-panel" :aria-label="title">
    <div class="panel-toolbar">
      <div class="panel-title">
        <h2>{{ title }}</h2>
        <span class="count-badge">{{ collection.length }}</span>
      </div>
      <div class="search-field">
        <AppIcon name="search" /><label class="sr-only" for="contact-search"
          >Search contacts by name</label
        ><input
          id="contact-search"
          v-model="search"
          type="search"
          placeholder="Search by first or last name…"
          autocomplete="off"
        /><button
          v-if="search"
          class="icon-button clear-search"
          aria-label="Clear search"
          @click="search = ''"
        >
          <AppIcon name="close" :size="16" />
        </button>
      </div>
    </div>
    <div class="list-meta">
      <span role="status" aria-live="polite">{{
        search
          ? `${filteredContacts.length} ${filteredContacts.length === 1 ? 'result' : 'results'}`
          : `${collection.length} ${collection.length === 1 ? 'person' : 'people'} in your circle`
      }}</span
      ><span><AppIcon name="sort" :size="16" />Last name, A–Z</span>
    </div>
    <div v-if="filteredContacts.length" class="contact-table">
      <div class="table-heading" aria-hidden="true">
        <span>Name</span><span class="email-column">Email address</span
        ><span class="phone-column">Phone number</span
        ><span class="group-column">Group</span><span></span>
      </div>
      <ul class="contact-list">
        <li
          v-for="contact in filteredContacts"
          :key="contact.id"
          class="contact-row"
        >
          <RouterLink
            :to="{ name: 'contact-details', params: { id: contact.id } }"
            class="contact-name"
            ><ContactAvatar :contact="contact" /><span
              ><strong>{{ contact.firstName }} {{ contact.lastName }}</strong
              ><span class="contact-subtitle">{{
                contact.jobTitle || contact.company || 'Personal contact'
              }}</span></span
            ></RouterLink
          >
          <span class="email-column">{{ contact.email }}</span>
          <span class="phone-column">{{ contact.phone || '—' }}</span>
          <span class="group-column"
            ><span
              class="group-badge"
              :class="`badge-${contact.group.toLowerCase()}`"
              >{{ contact.group }}</span
            ></span
          >
          <AppIcon
            v-if="contact.favourite"
            name="star"
            class="favourite-star"
            :size="17"
            aria-label="Favourite"
            role="img"
            :aria-hidden="false"
          /><span v-else></span>
        </li>
      </ul>
    </div>
    <div v-else class="empty-state">
      <span class="empty-icon"
        ><AppIcon :name="search ? 'search' : 'people'" :size="34"
      /></span>
      <h3>
        {{
          search
            ? 'No matches just yet'
            : favourites
              ? 'Your favourites belong here'
              : 'Make your first connection'
        }}
      </h3>
      <p>
        {{
          search
            ? 'Try a different first or last name.'
            : favourites
              ? 'Open a contact and select the star to keep them close.'
              : 'Add a contact to start building your circle.'
        }}
      </p>
      <button v-if="search" class="button secondary" @click="search = ''">
        Clear search
      </button>
      <RouterLink
        v-else-if="!favourites"
        :to="{ name: 'new-contact' }"
        class="button primary"
        ><AppIcon name="plus" />Add contact</RouterLink
      >
    </div>
    <div class="panel-footnote">
      <AppIcon name="shield" :size="16" /><span
        >Contacts are saved on this device in this browser.</span
      >
    </div>
  </section>
</template>
