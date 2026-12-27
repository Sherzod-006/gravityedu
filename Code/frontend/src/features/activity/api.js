import { useInfiniteQuery } from '@tanstack/react-query'
import { api } from '../../lib/http.js'

/** `base` — `/me` yoki maktab a’zosi manzili. Eng yangisi birinchi, davomi tugma bilan ochiladi. */
export const useActivity = (base) =>
  useInfiniteQuery({
    queryKey: ['activity', base],
    queryFn: ({ pageParam, signal }) =>
      api(`${base}/activity${pageParam ? `?cursor=${encodeURIComponent(pageParam)}` : ''}`, { signal }),
    initialPageParam: null,
    getNextPageParam: ({ nextCursor }) => nextCursor,
  })
