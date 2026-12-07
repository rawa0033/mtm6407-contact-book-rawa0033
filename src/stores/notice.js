import { ref } from 'vue'

export const notice = ref('')
let timeout

export function notify(message) {
  clearTimeout(timeout)
  notice.value = message
  timeout = setTimeout(() => {
    notice.value = ''
  }, 4500)
}
