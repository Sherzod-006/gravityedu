import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/http.js'
import { pollEvery } from '../../lib/poll.js'

const CHILDREN = ['children']
// `childId` — hisobi yo‘q farzand o‘rniga ota-onasi ish ko‘radi, bo‘lmasa odamning o‘zi.
const guardiansKey = (childId) => ['guardians', childId ?? 'me']
const guardiansPath = (childId) =>
  childId ? `/me/children/${encodeURIComponent(childId)}/guardians` : '/me/guardians'

/** Ota-onaning farzandlari va so‘rovlari. Farzand qabul qilsa yoki o‘zi qo‘shsa, sahifani yangilamasdan chiqadi. */
export const useChildren = () =>
  useQuery({
    queryKey: CHILDREN,
    queryFn: ({ signal }) => api('/me/children', { signal }),
    refetchInterval: pollEvery(15_000),
  })

/** O‘quvchiga kelgan so‘rovlar va bog‘langan ota-onasi. */
export const useGuardians = (childId) =>
  useQuery({
    queryKey: guardiansKey(childId),
    queryFn: ({ signal }) => api(guardiansPath(childId), { signal }),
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
export const useAddGuardian = (childId) =>
  useListMutation(guardiansKey(childId), (body) => api(guardiansPath(childId), { method: 'POST', body }))
export const useAcceptGuardian = (childId) =>
  useListMutation(guardiansKey(childId), (id) =>
    api(`${guardiansPath(childId)}/${id}/accept`, { method: 'POST' }),
  )
export const useRejectGuardian = (childId) =>
  useListMutation(guardiansKey(childId), ({ id, reason }) =>
    api(`${guardiansPath(childId)}/${id}/reject`, { method: 'POST', body: { reason } }),
  )

/** ID egasining qisqa ismi. `publicId` to‘liq bo‘lmaguncha so‘rov yuborilmaydi. */
export const useCandidate = (publicId, childId) =>
  useQuery({
    queryKey: [...guardiansKey(childId), 'candidates', publicId],
    queryFn: ({ signal }) => api(`${guardiansPath(childId)}/candidates/${publicId}`, { signal }),
    enabled: Boolean(publicId),
  })

const childKey = (id) => [...CHILDREN, id]
const childPath = (id, rest = '') => `/me/children/${encodeURIComponent(id)}${rest}`

/** Farzand sahifasi. `editable` ni server yoshga qarab har safar qayta hisoblaydi. */
export const useChild = (id) =>
  useQuery({
    queryKey: childKey(id),
    queryFn: ({ signal }) => api(childPath(id), { signal }),
    refetchInterval: pollEvery(15_000),
  })

/** Server yangilangan farzandni qaytaradi, ro‘yxat esa qayta o‘qiladi. */
function useChildMutation(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: async (child) => {
      await queryClient.cancelQueries({ queryKey: childKey(child.id) })
      queryClient.setQueryData(childKey(child.id), child)
      await queryClient.invalidateQueries({ queryKey: CHILDREN, exact: true })
    },
  })
}

export const useCreateChild = () =>
  useChildMutation((body) => api('/me/children/profiles', { method: 'POST', body }))
export const useRenameChild = (id) =>
  useChildMutation((body) => api(childPath(id), { method: 'PATCH', body }))
export const useSaveChildDetails = (id) =>
  useChildMutation((body) => api(childPath(id, '/details'), { method: 'PUT', body }))
export const useSaveChildPhoto = (id) =>
  useChildMutation((photo) => api(childPath(id, '/photo'), { method: 'PUT', body: { photo } }))
export const useRemoveChildPhoto = (id) =>
  useChildMutation(() => api(childPath(id, '/photo'), { method: 'DELETE' }))
export const useHandOver = () =>
  useChildMutation(({ id, ...body }) => api(childPath(id, '/account'), { method: 'POST', body }))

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
