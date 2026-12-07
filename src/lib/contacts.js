export const STORAGE_KEY = 'rawa0033-contact-book-v1'
export const groups = ['Friends', 'Family', 'Work', 'Other']

const textFields = [
  'firstName',
  'lastName',
  'email',
  'phone',
  'company',
  'jobTitle',
  'address',
  'notes',
]
const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true })

export function cleanContact(contact) {
  const cleaned = Object.fromEntries(
    textFields.map((key) => [key, String(contact[key] ?? '').trim()]),
  )
  return {
    ...cleaned,
    group: groups.includes(contact.group) ? contact.group : 'Other',
    favourite: contact.favourite === true,
  }
}

export function validateContact(contact) {
  if (!contact.firstName || !contact.lastName)
    throw new Error('Please enter a first and last name.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email))
    throw new Error('Please enter a valid email address.')
}

export function sortContacts(contacts) {
  return [...contacts].sort(
    (a, b) =>
      collator.compare(a.lastName, b.lastName) ||
      collator.compare(a.firstName, b.firstName),
  )
}

const searchText = (value) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

export function filterContacts(contacts, query = '') {
  const words = searchText(query.trim()).split(/\s+/).filter(Boolean)
  return contacts.filter((contact) => {
    const name = searchText(`${contact.firstName} ${contact.lastName}`)
    return words.every((word) => name.includes(word))
  })
}

// Save first, then update memory. A failed storage write never reports success.
export function createContactRepository(storage, initialContacts = []) {
  let contacts = []

  function reload() {
    const raw = storage.getItem(STORAGE_KEY)
    if (raw === null) {
      contacts = initialContacts.map((contact) => ({
        ...cleanContact(contact),
        id: contact.id,
      }))
      storage.setItem(STORAGE_KEY, JSON.stringify(contacts))
      return
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed))
      throw new Error('Saved contacts are not a list.')
    const ids = new Set()
    const loaded = parsed.map((contact) => {
      if (
        !contact ||
        typeof contact.id !== 'string' ||
        !contact.id ||
        ids.has(contact.id)
      ) {
        throw new Error('A saved contact is invalid.')
      }
      ids.add(contact.id)
      const cleaned = cleanContact(contact)
      validateContact(cleaned)
      return { ...cleaned, id: contact.id }
    })
    contacts = loaded
  }

  function save(nextContacts) {
    storage.setItem(STORAGE_KEY, JSON.stringify(nextContacts))
    contacts = nextContacts
  }

  reload()

  return {
    all: () => contacts.map((contact) => ({ ...contact })),
    reload,
    add(values) {
      const contact = cleanContact(values)
      validateContact(contact)
      contact.id = crypto.randomUUID()
      save([...contacts, contact])
      return contact.id
    },
    update(id, values) {
      if (!contacts.some((contact) => contact.id === id))
        throw new Error('This contact could not be found.')
      const contact = { ...cleanContact(values), id }
      validateContact(contact)
      save(contacts.map((item) => (item.id === id ? contact : item)))
    },
    remove(id) {
      if (!contacts.some((contact) => contact.id === id))
        throw new Error('This contact could not be found.')
      save(contacts.filter((contact) => contact.id !== id))
    },
  }
}
