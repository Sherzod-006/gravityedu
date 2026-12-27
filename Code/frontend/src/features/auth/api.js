import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/http.js'

const SESSION_KEY = ['session']

/** `data.user` — kirgan shaxs yoki `null`. */
export function useSession() {
  return useQuery({
    queryKey: SESSION_KEY,
    queryFn: ({ signal }) => api('/auth/session', { signal }),
    staleTime: 5 * 60 * 1000,
  })
}

function useSessionMutation(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: async (session) => {
      await queryClient.cancelQueries({ queryKey: SESSION_KEY })
      // Avvalgi foydalanuvchining ma’lumoti keshda qolmasin.
      queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== SESSION_KEY[0] })
      queryClient.setQueryData(SESSION_KEY, session)
    },
  })
}

/** `mode`: `login` yoki `register`. */
export const useEnter = () =>
  useSessionMutation(({ mode, values }) =>
    api(`/auth/${mode}`, { method: 'POST', body: values }),
  )

export const useLogout = () => useSessionMutation(() => api('/auth/logout', { method: 'POST' }))
