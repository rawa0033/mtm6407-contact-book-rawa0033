import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createContactRepository,
  sortContacts,
  filterContacts,
  STORAGE_KEY,
} from '../src/lib/contacts.js'

function memoryStorage(initial) {
  const values = new Map(initial === undefined ? [] : [[STORAGE_KEY, initial]])
  return {
    getItem: (key) => (values.has(key) ? values.get(key) : null),
    setItem: (key, value) => values.set(key, value),
  }
}

const person = (firstName, lastName) => ({
  firstName,
  lastName,
  email: `${firstName.trim()}@example.com`,
  phone: '',
  group: 'Friends',
})

test('sorts by last name, then first name, without mutating the source', () => {
  const contacts = [
    person('Zoe', 'Young'),
    person('Maya', 'chen'),
    person('Adam', 'Chen'),
    person('Aisha', 'Patel'),
  ]
  assert.deepEqual(
    sortContacts(contacts).map((contact) => contact.firstName),
    ['Adam', 'Maya', 'Aisha', 'Zoe'],
  )
  assert.equal(contacts[0].firstName, 'Zoe')
})

test('search matches first names, last names, full names, case, spaces, and accents', () => {
  const contacts = [person('Maya', 'Chen'), person('Élodie', 'Dubois')]
  for (const query of ['maya', 'CHEN', ' Maya   Chen ', 'chen maya'])
    assert.deepEqual(filterContacts(contacts, query), [contacts[0]])
  assert.deepEqual(filterContacts(contacts, 'elodie'), [contacts[1]])
  assert.equal(filterContacts(contacts, 'no such person').length, 0)
  assert.equal(filterContacts(contacts, '  ').length, 2)
})

test('add, edit, and delete survive repository reloads, including an empty book', () => {
  const storage = memoryStorage()
  const repository = createContactRepository(storage)
  const id = repository.add({
    ...person(' Maya ', ' Chen '),
    company: 'Studio',
    notes: 'Remember this',
    favourite: true,
  })
  assert.equal(createContactRepository(storage).all()[0].firstName, 'Maya')
  assert.equal(createContactRepository(storage).all()[0].favourite, true)
  repository.update(id, {
    ...person('Maya', 'Anderson'),
    phone: '613-555-0101',
    address: 'Ottawa',
    jobTitle: 'Designer',
    company: 'North',
    notes: 'Updated note',
    group: 'Work',
  })
  const saved = createContactRepository(storage).all()[0]
  assert.equal(saved.id, id)
  assert.equal(saved.lastName, 'Anderson')
  assert.equal(saved.notes, 'Updated note')
  assert.equal(saved.phone, '613-555-0101')
  assert.equal(saved.address, 'Ottawa')
  assert.equal(saved.jobTitle, 'Designer')
  assert.equal(saved.company, 'North')
  assert.equal(saved.group, 'Work')
  repository.remove(id)
  assert.deepEqual(
    createContactRepository(storage, [
      { ...person('Seed', 'Example'), id: 'seed' },
    ]).all(),
    [],
  )
})

test('failed storage writes keep the current contact and saved data intact', () => {
  const storage = memoryStorage()
  const repository = createContactRepository(storage)
  const id = repository.add(person('Maya', 'Chen'))
  const saved = storage.getItem(STORAGE_KEY)
  storage.setItem = () => {
    throw new DOMException('Storage full', 'QuotaExceededError')
  }
  assert.throws(() => repository.update(id, person('Maya', 'Young')), {
    name: 'QuotaExceededError',
  })
  assert.throws(() => repository.remove(id), { name: 'QuotaExceededError' })
  assert.equal(repository.all()[0].lastName, 'Chen')
  assert.equal(storage.getItem(STORAGE_KEY), saved)
})

test('malformed storage is preserved, and invalid form values are rejected', () => {
  for (const invalid of ['broken json', '{}', '[null]', '[{"id":"x"}]']) {
    const storage = memoryStorage(invalid)
    assert.throws(() => createContactRepository(storage))
    assert.equal(storage.getItem(STORAGE_KEY), invalid)
  }
  const repository = createContactRepository(memoryStorage())
  assert.throws(() => repository.add(person('  ', 'Chen')))
  assert.throws(() =>
    repository.add({ ...person('Maya', 'Chen'), email: 'invalid-email' }),
  )
  assert.throws(() => repository.update('missing', person('Maya', 'Chen')))
  assert.throws(() => repository.remove('missing'))
  assert.deepEqual(repository.all(), [])
})
