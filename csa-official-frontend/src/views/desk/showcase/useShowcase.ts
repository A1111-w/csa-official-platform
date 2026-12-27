import { ref } from 'vue'

// Decide the initial source only after the authorized list request succeeds.
// Empty filtered results and later deletions must not redirect the user into examples.
export function useShowcase() {
  const ready = ref(false)
  const samples = ref(false)
  const editing = ref(false)
  function receive(count:number) {
    if (!ready.value) samples.value = count === 0 && !editing.value
    else if (count > 0) samples.value = false
    ready.value = true
  }
  function composerToggled(event: Event) {
    const el = event.currentTarget as HTMLDetailsElement
    editing.value = el.open
    if (el.open) samples.value = false
  }
  function resetSource() {
    ready.value = false
    samples.value = false
    editing.value = false
  }
  return { ready, samples, editing, receive, composerToggled, resetSource }
}
