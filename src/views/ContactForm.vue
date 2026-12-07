<script setup>
import { computed, reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import ContactAvatar from '../components/ContactAvatar.vue'
import NotFound from './NotFound.vue'
import { useContacts } from '../stores/contacts.js'
import { cleanContact, groups } from '../lib/contacts.js'
import { notify } from '../stores/notice.js'

const route = useRoute()
const router = useRouter()
const { findContact, addContact, updateContact } = useContacts()
const editing = route.name === 'edit-contact'
const original = computed(() => (editing ? findContact(route.params.id) : null))
const form = reactive(cleanContact(original.value || { group: 'Friends' }))
const error = ref('')
const saving = ref(false)
const cancelRoute = computed(() =>
  editing
    ? { name: 'contact-details', params: { id: route.params.id } }
    : { name: 'contacts' },
)

async function saveContact() {
  if (saving.value) return
  saving.value = true
  error.value = ''
  try {
    let id = route.params.id
    if (editing) updateContact(id, form)
    else id = addContact(form)
    await router.push({ name: 'contact-details', params: { id } })
    notify(editing ? 'Contact updated.' : 'New connection added.')
  } catch (failure) {
    error.value = failure.message
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <NotFound v-if="editing && !original" contact />
  <section v-else class="form-page">
    <RouterLink :to="cancelRoute" class="back-link"
      ><AppIcon name="back" :size="18" />{{
        editing ? 'Contact details' : 'All contacts'
      }}</RouterLink
    >
    <div class="page-heading compact">
      <div>
        <p class="eyebrow">
          {{ editing ? 'A QUICK REFRESH' : 'ROOM FOR ONE MORE' }}
        </p>
        <h1 tabindex="-1">
          {{ editing ? 'Edit contact' : 'New contact'
          }}<span class="heading-dot">.</span>
        </h1>
        <p class="page-description">
          {{
            editing
              ? 'Keep the connection. Update the details.'
              : 'Every good connection starts here.'
          }}
        </p>
      </div>
    </div>
    <form class="form-card" @submit.prevent="saveContact">
      <div class="form-intro">
        <ContactAvatar :contact="form" large />
        <div>
          <strong>{{
            [form.firstName, form.lastName].filter(Boolean).join(' ') ||
            'Someone new'
          }}</strong>
          <p>
            Fields marked <span class="required-mark">*</span> are required.
          </p>
        </div>
      </div>
      <div class="form-body">
        <div v-if="error" class="alert error" role="alert">{{ error }}</div>
        <fieldset>
          <legend>The essentials</legend>
          <div class="form-grid">
            <div class="field">
              <label for="first-name"
                >First name <span class="required-mark">*</span></label
              ><input
                id="first-name"
                v-model="form.firstName"
                name="given-name"
                autocomplete="given-name"
                maxlength="100"
                pattern=".*\S.*"
                required
              />
            </div>
            <div class="field">
              <label for="last-name"
                >Last name <span class="required-mark">*</span></label
              ><input
                id="last-name"
                v-model="form.lastName"
                name="family-name"
                autocomplete="family-name"
                maxlength="100"
                pattern=".*\S.*"
                required
              />
            </div>
            <div class="field">
              <label for="email"
                >Email address <span class="required-mark">*</span></label
              ><input
                id="email"
                v-model="form.email"
                name="email"
                type="email"
                autocomplete="email"
                maxlength="254"
                required
                placeholder="name@example.com"
              />
            </div>
            <div class="field">
              <label for="phone">Phone number</label
              ><input
                id="phone"
                v-model="form.phone"
                name="tel"
                type="tel"
                autocomplete="tel"
                maxlength="60"
                placeholder="613-555-0123"
              />
            </div>
            <div class="field full-width">
              <label for="address">Address</label
              ><textarea
                id="address"
                v-model="form.address"
                name="street-address"
                autocomplete="street-address"
                rows="2"
                maxlength="500"
                placeholder="Street address, city, province"
              />
            </div>
          </div>
        </fieldset>
        <fieldset>
          <legend>A little more context</legend>
          <div class="form-grid">
            <div class="field">
              <label for="company">Company</label
              ><input
                id="company"
                v-model="form.company"
                name="organization"
                autocomplete="organization"
                maxlength="150"
                placeholder="Where they work"
              />
            </div>
            <div class="field">
              <label for="job-title">Job title</label
              ><input
                id="job-title"
                v-model="form.jobTitle"
                name="organization-title"
                autocomplete="organization-title"
                maxlength="150"
                placeholder="What they do"
              />
            </div>
            <div class="field">
              <label for="group">Group</label
              ><select id="group" v-model="form.group" name="group">
                <option v-for="group in groups" :key="group">
                  {{ group }}
                </option>
              </select>
            </div>
            <div class="field favourite-field">
              <label class="checkbox-label" for="favourite"
                ><input
                  id="favourite"
                  v-model="form.favourite"
                  type="checkbox"
                /><AppIcon name="star" :size="18" /><span
                  >Add to favourites</span
                ></label
              >
            </div>
            <div class="field full-width">
              <label for="notes">Notes</label
              ><textarea
                id="notes"
                v-model="form.notes"
                rows="4"
                maxlength="2000"
                placeholder="A birthday, a shared interest, something to remember…"
              />
            </div>
          </div>
        </fieldset>
      </div>
      <div class="form-footer">
        <RouterLink :to="cancelRoute" class="button secondary"
          >Cancel</RouterLink
        ><button class="button primary" type="submit" :disabled="saving">
          <AppIcon name="check" :size="18" />{{
            saving ? 'Saving…' : editing ? 'Save changes' : 'Save contact'
          }}
        </button>
      </div>
    </form>
  </section>
</template>
