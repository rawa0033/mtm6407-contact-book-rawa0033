<script setup>
defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 20 },
})
const paths = {
  book: [
    'M6 3h14v18H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z',
    'M8 3v18M1 8h5M1 16h5',
    'M12 8h4M12 12h4',
  ],
  people: [
    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2',
    'M16 3a4 4 0 0 1 0 8',
    'M22 21v-2a4 4 0 0 0-3-3.87',
  ],
  person: ['M20 21v-2a7 7 0 0 0-14 0v2'],
  search: ['m21 21-4.5-4.5'],
  plus: ['M12 5v14M5 12h14'],
  star: [
    'm12 3 2.8 5.7 6.3.9-4.55 4.43 1.07 6.27L12 17.34l-5.62 2.96 1.07-6.27L2.9 9.6l6.3-.9Z',
  ],
  mail: [
    'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z',
    'm22 6-10 7L2 6',
  ],
  phone: [
    'M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.6a2 2 0 0 1-.5 2.1L9 10.7a16 16 0 0 0 4.3 4.3l1.3-1.3a2 2 0 0 1 2.1-.5c.8.3 1.7.6 2.6.7a2 2 0 0 1 2.7 2Z',
  ],
  pin: ['M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z'],
  briefcase: ['M3 7h18v14H3Z', 'M8 7V3h8v4M3 12a20 20 0 0 0 18 0M12 12v4'],
  edit: ['m16 3 5 5-12 12-6 1 1-6Z', 'm13 6 5 5'],
  trash: ['M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7'],
  close: ['m6 6 12 12M6 18 18 6'],
  check: ['m5 12 4 4L19 6'],
  chevron: ['m9 5 7 7-7 7'],
  back: ['m14 6-6 6 6 6'],
  sort: ['M8 4v16m-4-4 4 4 4-4M15 6h5M15 11h4M15 16h3'],
  shield: ['m12 3 9 4v5c0 5-9 9-9 9s-9-4-9-9V7Z', 'm8 12 3 3 5-6'],
}
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path v-for="(path, index) in paths[name] || []" :key="index" :d="path" />
    <circle v-if="name === 'people'" cx="9" cy="7" r="4" />
    <circle v-if="name === 'person'" cx="13" cy="6" r="4" />
    <circle v-if="name === 'search'" cx="10.5" cy="10.5" r="7.5" />
    <circle v-if="name === 'pin'" cx="12" cy="10" r="2.5" />
  </svg>
</template>
