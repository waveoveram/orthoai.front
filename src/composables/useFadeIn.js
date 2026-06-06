import { onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'

export function useFadeIn() {
  let intersectionObserver = null
  let mutationObserver     = null
  const router = useRouter()

  function observeAll() {
    document.querySelectorAll('.public-site-root .fade-in:not(.observed)').forEach(el => {
      el.classList.add('observed')
      intersectionObserver.observe(el)
    })
  }

  onMounted(async () => {
    await nextTick()

    intersectionObserver = new IntersectionObserver(
      entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('visible')
            intersectionObserver.unobserve(e.target)
          }
        })
      },
      { threshold: 0.08 }
    )

    observeAll()

    mutationObserver = new MutationObserver(async () => {
      await nextTick()
      observeAll()
    })

    mutationObserver.observe(document.body, { childList: true, subtree: true })
  })

  onUnmounted(() => {
    intersectionObserver?.disconnect()
    mutationObserver?.disconnect()
  })
}
