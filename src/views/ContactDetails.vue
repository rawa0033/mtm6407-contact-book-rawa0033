<script setup>
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import ContactAvatar from '../components/ContactAvatar.vue'
import NotFound from './NotFound.vue'
import { useContacts } from '../stores/contacts.js'
import { notify } from '../stores/notice.js'

const route = useRoute()
const router = useRouter()
const { findContact, updateContact, deleteContact } = useContacts()
const contact = computed(() => findContact(route.params.id))
const fullName = computed(
  () => `${contact.value?.firstName || ''} ${contact.value?.lastName || ''}`,
)
const confirmDialog = ref(null)
const error = ref('')
const deleteError = ref('')

function toggleFavourite() {
  try {
    updateContact(contact.value.id, {
      ...contact.value,
      favourite: !contact.value.favourite,
    })
    error.value = ''
    notify(
      contact.value.favourite
        ? 'Added to favourites.'
        : 'Removed from favourites.',
    )
  } catch (failure) {
    error.value = failure.message
  }
}

function openDeleteDialog() {
  deleteError.value = ''
  confirmDialog.value.showModal()
}

function removeContact() {
  try {
    const name = fullName.value
    deleteContact(contact.value.id)
    router.push({ name: 'contacts' })
    notify(`${name} was deleted.`)
  } catch (failure) {
    deleteError.value = failure.message
  }
}
</script>

<template>
  <NotFound v-if="!contact" contact />
  <section v-else class="detail-page">
    <RouterLink :to="{ name: 'contacts' }" class="back-link"
      ><AppIcon name="back" :size="18" />All contacts</RouterLink
    >
    <div class="page-heading compact">
      <div>
        <p class="eyebrow">THE DETAILS THAT MATTER</p>
        <h1 tabindex="-1">Contact details<span class="heading-dot">.</span></h1>
      </div>
    </div>
    <div v-if="error" class="alert error" role="alert">{{ error }}</div>
    <article class="detail-card">
      <div class="profile-header">
        <ContactAvatar :contact="contact" large />
        <div class="profile-name">
          <h2>{{ fullName }}</h2>
          <p>
            {{
              [contact.jobTitle, contact.company]
                .filter(Boolean)
                .join(' at ') || 'A person in your circle'
            }}
          </p>
          <span
            class="group-badge"
            :class="`badge-${contact.group.toLowerCase()}`"
            >{{ contact.group }}</span
          >
        </div>
        <div class="profile-actions">
          <button
            class="icon-button favourite-button"
            :class="{ selected: contact.favourite }"
            :aria-pressed="contact.favourite"
            :aria-label="
              contact.favourite ? 'Remove from favourites' : 'Add to favourites'
            "
            @click="toggleFavourite"
          >
            <AppIcon name="star" :size="21" /></button
          ><RouterLink
            :to="{ name: 'edit-contact', params: { id: contact.id } }"
            class="button secondary"
            ><AppIcon name="edit" :size="17" />Edit contact</RouterLink
          >
        </div>
      </div>
      <div class="detail-body">
        <section class="info-section">
          <h3>Contact information</h3>
          <dl class="details-grid">
            <div class="info-item">
              <AppIcon name="mail" />
              <div>
                <dt>Email address</dt>
                <dd>
                  <a :href="`mailto:${contact.email}`">{{ contact.email }}</a>
                </dd>
              </div>
            </div>
            <div class="info-item">
              <AppIcon name="phone" />
              <div>
                <dt>Phone number</dt>
                <dd>
                  <a
                    v-if="contact.phone"
                    :href="`tel:${contact.phone.replace(/[^+\d]/g, '')}`"
                    >{{ contact.phone }}</a
                  ><span v-else class="not-added">Not added</span>
                </dd>
              </div>
            </div>
            <div class="info-item full-width">
              <AppIcon name="pin" />
              <div>
                <dt>Address</dt>
                <dd class="preserve-lines">
                  {{ contact.address || 'Not added' }}
                </dd>
              </div>
            </div>
          </dl>
        </section>
        <section class="info-section">
          <h3>Work information</h3>
          <dl class="details-grid">
            <div class="info-item">
              <AppIcon name="briefcase" />
              <div>
                <dt>Company</dt>
                <dd>{{ contact.company || 'Not added' }}</dd>
              </div>
            </div>
            <div class="info-item">
              <AppIcon name="person" />
              <div>
                <dt>Job title</dt>
                <dd>{{ contact.jobTitle || 'Not added' }}</dd>
              </div>
            </div>
          </dl>
        </section>
        <section class="info-section notes-section">
          <h3>A little more about {{ contact.firstName }}</h3>
          <p class="preserve-lines">
            {{
              contact.notes ||
              'No notes yet. Add something you’d like to remember.'
            }}
          </p>
        </section>
      </div>
      <div class="detail-card-footer">
        <span>Keep their details up to date.</span
        ><button class="text-danger" @click="openDeleteDialog">
          <AppIcon name="trash" :size="17" />Delete contact
        </button>
      </div>
    </article>
    <dialog
      ref="confirmDialog"
      class="confirm-dialog"
      aria-labelledby="delete-title"
      aria-describedby="delete-description"
    >
      <span class="delete-icon"><AppIcon name="trash" :size="26" /></span>
      <h2 id="delete-title">Delete {{ contact.firstName }}?</h2>
      <p id="delete-description">
        {{ fullName }} will be removed from your contact book. This can’t be
        undone.
      </p>
      <p v-if="deleteError" class="alert error" role="alert">
        {{ deleteError }}
      </p>
      <div class="dialog-actions">
        <button
          class="button secondary"
          autofocus
          @click="confirmDialog.close()"
        >
          Keep contact</button
        ><button class="button danger" @click="removeContact">
          Delete contact
        </button>
      </div>
    </dialog>
  </section>
</template>
