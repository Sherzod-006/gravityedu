import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/http.js'
import { restoreReminder } from './reminder.js'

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
      restoreReminder()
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

/** Profil o‘zgaradi, sessiya va boshqa kesh o‘z joyida qoladi. */
function useProfileMutation(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (session) => queryClient.setQueryData(SESSION_KEY, session),
  })
}

export const useRename = () =>
  useProfileMutation((values) => api('/me', { method: 'PATCH', body: values }))

export const useSaveDetails = () =>
  useProfileMutation((values) => api('/me/details', { method: 'PUT', body: values }))

export const useSavePhoto = () =>
  useProfileMutation((photo) => api('/me/photo', { method: 'PUT', body: { photo } }))

export const useRemovePhoto = () =>
  useProfileMutation(() => api('/me/photo', { method: 'DELETE' }))

/** Rasm manzili `<img>` uchun. */
export const photoSrc = ({ photoUrl }) => photoUrl && `/api${photoUrl}`

export const useChangeEmail = () =>
  useProfileMutation((values) => api('/me/email', { method: 'POST', body: values }))

const DEVICES_KEY = ['devices']

/** Hisob ochiq turgan joylar, eng yangisi birinchi. */
export const useDeviceSessions = () =>
  useQuery({
    queryKey: DEVICES_KEY,
    queryFn: ({ signal }) => api('/me/sessions', { signal }),
  })

/** `id` berilmasa joriysidan boshqa hammasi yopiladi. */
export function useCloseSessions() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) => api(id ? `/me/sessions/${id}` : '/me/sessions', { method: 'DELETE' }),
    onSuccess: (sessions) => queryClient.setQueryData(DEVICES_KEY, sessions),
  })
}

/** Parol almashganda server boshqa seanslarni yopadi. */
export function useChangePassword() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values) => api('/me/password', { method: 'POST', body: values }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DEVICES_KEY })
    },
  })
}

export const useLogout = () => useSessionMutation(() => api('/auth/logout', { method: 'POST' }))
