import type { RequestItem } from '../../../shared/types/domain'
import { requestsApi } from './api'

export function useRequestsSearch(initialItems: Ref<RequestItem[] | null | undefined>) {
  const searchQuery = ref('')
  const requestsList = ref<RequestItem[]>(initialItems.value || [])
  let activeController: AbortController | null = null
  let requestSequence = 0

  watch(initialItems, (val) => {
    if (val) requestsList.value = val
  })

  const search = async () => {
    if (activeController) activeController.abort()
    activeController = new AbortController()
    const currentSeq = ++requestSequence

    try {
      const res = await requestsApi.list(
        { q: searchQuery.value.trim() || undefined },
        activeController.signal,
      )
      if (currentSeq === requestSequence) {
        requestsList.value = res
      }
    } catch (err: unknown) {
      if ((err as { name?: string })?.name !== 'AbortError') {
        console.error(err)
      }
    }
  }

  return { searchQuery, requestsList, search }
}
