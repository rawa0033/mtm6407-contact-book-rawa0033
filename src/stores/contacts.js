import { computed, ref } from 'vue'
import {
  createContactRepository,
  sortContacts,
  STORAGE_KEY,
} from '../lib/contacts.js'
import { sampleContacts } from '../data/sampleContacts.js'

const contacts = ref([])
const loadError = ref('')
let repository

try {
  repository = createContactRepository(window.localStorage, sampleContacts)
  contacts.value = repository.all()
} catch {
  loadError.value =
    'We couldn’t load your saved contacts. Try reloading this page. Your existing data has not been changed.'
}

window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY && event.key !== null) return
  try {
    repository = createContactRepository(window.localStorage, [])
    contacts.value = repository.all()
    loadError.value = ''
  } catch {
    loadError.value =
      'We couldn’t read the latest contacts. Please reload this page.'
  }
})

function runMutation(action) {
  if (!repository || loadError.value)
    throw new Error('Contacts are unavailable. Please reload this page.')
  try {
    const result = action()
    contacts.value = repository.all()
    return result
  } catch (error) {
    if (error.name === 'QuotaExceededError' || error.name === 'SecurityError') {
      throw new Error(
        'Your browser couldn’t save this change. Check that browser storage is available and try again.',
      )
    }
    throw error
  }
}

export function useContacts() {
  return {
    contacts: computed(() => sortContacts(contacts.value)),
    loadError: computed(() => loadError.value),
    findContact: (id) => contacts.value.find((contact) => contact.id === id),
    addContact: (values) => runMutation(() => repository.add(values)),
    updateContact: (id, values) =>
      runMutation(() => repository.update(id, values)),
    deleteContact: (id) => runMutation(() => repository.remove(id)),
  }
}
