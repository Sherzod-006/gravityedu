import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/http.js'
import { pollEvery } from '../../lib/poll.js'

const CHILDREN = ['children']
const GUARDIANS = ['guardians']

/** Ota-onaning farzandlari va so‘rovlari. Farzand qabul qilsa yoki o‘zi qo‘shsa, sahifani yangilamasdan chiqadi. */
export const useChildren = () =>
  useQuery({
    queryKey: CHILDREN,
    queryFn: ({ signal }) => api('/me/children', { signal }),
    refetchInterval: pollEvery(15_000),
  })

/** O‘quvchiga kelgan so‘rovlar va bog‘langan ota-onasi. */
export const useGuardians = () =>
  useQuery({
    queryKey: GUARDIANS,
    queryFn: ({ signal }) => api('/me/guardians', { signal }),
    refetchInterval: pollEvery(15_000),
  })

/** Server har amaldan keyin yangi ro‘yxatni qaytaradi. */
function useListMutation(queryKey, mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: async (list) => {
      await queryClient.cancelQueries({ queryKey, exact: true })
      queryClient.setQueryData(queryKey, list)
    },
    // So‘rov boshqa joyda yopilgan bo‘lishi mumkin.
    onError: () => queryClient.invalidateQueries({ queryKey, exact: true }),
  })
}

export const useRequestChild = () =>
  useListMutation(CHILDREN, (body) => api('/me/children', { method: 'POST', body }))
export const useEndChild = () =>
  useListMutation(CHILDREN, (id) => api(`/me/children/${id}`, { method: 'DELETE' }))
export const useAddGuardian = () =>
  useListMutation(GUARDIANS, (body) => api('/me/guardians', { method: 'POST', body }))
export const useAcceptGuardian = () =>
  useListMutation(GUARDIANS, (id) => api(`/me/guardians/${id}/accept`, { method: 'POST' }))
export const useRejectGuardian = () =>
  useListMutation(GUARDIANS, ({ id, reason }) =>
    api(`/me/guardians/${id}/reject`, { method: 'POST', body: { reason } }),
  )

/** ID egasining qisqa ismi. `publicId` to‘liq bo‘lmaguncha so‘rov yuborilmaydi. */
export const useCandidate = (publicId) =>
  useQuery({
    queryKey: [...GUARDIANS, 'candidates', publicId],
    queryFn: ({ signal }) => api(`/me/guardians/candidates/${publicId}`, { signal }),
    enabled: Boolean(publicId),
  })

const linksPath = (schoolId) => `/schools/${encodeURIComponent(schoolId)}/guardian-links`

/** Maktab o‘quvchilarining ota-onalari, faqat xodimlarga. */
export const useSchoolLinks = (schoolId, { search, cursor }) =>
  useQuery({
    queryKey: ['schools', schoolId, 'guardian-links', { search, cursor }],
    queryFn: ({ signal }) => {
      const query = new URLSearchParams({ ...(search && { search }), ...(cursor && { cursor }) })
      return api(`${linksPath(schoolId)}?${query}`, { signal })
    },
    placeholderData: keepPreviousData,
  })

export function useEndSchoolLink(schoolId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) => api(`${linksPath(schoolId)}/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['schools', schoolId, 'guardian-links'] }),
  })
}
