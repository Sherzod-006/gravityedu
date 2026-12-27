import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/http.js'
import { pollEvery } from '../../lib/poll.js'

const path = (schoolId, rest) => `/schools/${encodeURIComponent(schoolId)}/${rest}`

/** Kirgan shaxsning o‘zi maktabdami. Turniketdan o‘tgach chiroq bir necha soniyada o‘zgaradi. */
export const useMyPresence = (schoolId) =>
  useQuery({
    queryKey: ['schools', schoolId, 'my-presence'],
    queryFn: ({ signal }) => api(path(schoolId, 'my-presence'), { signal }),
    refetchInterval: pollEvery(5000),
  })

/** Istalgan maktabida: navbar va profil uchun. Kartasi yo‘q odamda `null`. */
export const useWhereabouts = () =>
  useQuery({
    queryKey: ['whereabouts'],
    queryFn: ({ signal }) => api('/me/presence', { signal }),
    refetchInterval: pollEvery(10_000),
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
      for (const key of ['my-presence', 'presence', 'members']) {
        queryClient.invalidateQueries({ queryKey: ['schools', schoolId, key] })
      }
    },
  })
}
