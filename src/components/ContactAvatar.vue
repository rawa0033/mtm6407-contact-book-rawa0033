<script setup>
import { computed } from 'vue'
const props = defineProps({
  contact: { type: Object, required: true },
  large: Boolean,
})
const initials = computed(
  () =>
    `${props.contact.firstName?.[0] || ''}${props.contact.lastName?.[0] || ''}`.toUpperCase() ||
    '?',
)
const colour = computed(
  () =>
    [...(props.contact.firstName || '')].reduce(
      (sum, char) => sum + char.charCodeAt(0),
      0,
    ) % 5,
)
</script>

<template>
  <span
    class="avatar"
    :class="[`avatar-${colour}`, { 'avatar-large': large }]"
    aria-hidden="true"
    >{{ initials }}</span
  >
</template>
