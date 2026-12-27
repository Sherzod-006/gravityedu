import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/http.js'
import { pollEvery } from '../../lib/poll.js'

const path = (schoolId, rest) => `/schools/${encodeURIComponent(schoolId)}/${rest}`

/** Istalgan maktabida: bosh sahifa navbari va profil uchun. Turniketdan o‘tgach bir necha soniyada o‘zgaradi. Kartasi yo‘q odamda `null`. */
export const useWhereabouts = () =>
  useQuery({
    queryKey: ['whereabouts'],
    queryFn: ({ signal }) => api('/me/presence', { signal }),
    refetchInterval: pollEvery(5000),
  })

/** Hozir maktabda nechta odam bor. */
export const usePresentCounts = (schoolId) =>
  useQuery({
    queryKey: ['schools', schoolId, 'presence'],
    queryFn: ({ signal }) => api(path(schoolId, 'presence'), { signal }),
    refetchInterval: pollEvery(10_000),
  })

/** Karta tegizildi. Kirish yoki chiqish ekanini server aniqlaydi. */
export function usePass(schoolId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (code) => api(path(schoolId, 'gate-passages'), { method: 'POST', body: { code } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['whereabouts'] })
      for (const key of ['presence', 'members']) {
        queryClient.invalidateQueries({ queryKey: ['schools', schoolId, key] })
      }
    },
  })
}
