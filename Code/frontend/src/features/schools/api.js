import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/http.js'
import { pollEvery } from '../../lib/poll.js'

/**
 * Kirgan shaxsga rol berilgan maktablar. Ro‘yxat kelmaguncha yoki roli yo‘q odamda bo‘sh:
 * kabinetga oid qismlar unda umuman chiqmaydi.
 */
export const useMySchools = () => useMySchoolsQuery().data?.items ?? []

/** Roli yo‘q odamni hali yuklanmagan ro‘yxatdan ajratish kerak bo‘lganda. */
export const useMySchoolsQuery = () =>
  useQuery({
    queryKey: ['schools', 'mine'],
    queryFn: ({ signal }) => api('/me/schools', { signal }),
  })

/** Maktab va shu yerdagi rollar. A’zo bo‘lmasa `SCHOOL_ACCESS_DENIED` (403). */
export const useWorkspace = (schoolId) =>
  useQuery({
    queryKey: ['schools', schoolId, 'workspace'],
    queryFn: ({ signal }) => api(`/schools/${encodeURIComponent(schoolId)}/workspace`, { signal }),
  })

const schoolPath = (schoolId) => `/schools/${encodeURIComponent(schoolId)}`

/** `group`: `staff` yoki `students`. Sahifa almashganda eski ro‘yxat ko‘rinib turadi. */
export const useMembers = (schoolId, { group, search, cursor }) =>
  useQuery({
    queryKey: ['schools', schoolId, 'members', { group, search, cursor }],
    queryFn: ({ signal }) => {
      const query = new URLSearchParams({ group, ...(search && { search }), ...(cursor && { cursor }) })
      return api(`${schoolPath(schoolId)}/members?${query}`, { signal })
    },
    placeholderData: keepPreviousData,
    refetchInterval: pollEvery(15_000),
  })

/** 8 xonali ID egasi. `publicId` to‘liq bo‘lmaguncha so‘rov yuborilmaydi. */
export const usePerson = (schoolId, publicId) =>
  useQuery({
    queryKey: ['schools', schoolId, 'people', publicId],
    queryFn: ({ signal }) => api(`${schoolPath(schoolId)}/people/${publicId}`, { signal }),
    enabled: Boolean(publicId),
  })

// Rol o‘zgarsa ro‘yxat, statistika va o‘zimizning ruxsatimiz ham yangilanadi.
function useSchoolMutation(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['schools'] }),
  })
}

export const useAssignRole = (schoolId) =>
  useSchoolMutation((body) => api(`${schoolPath(schoolId)}/memberships`, { method: 'POST', body }))

export const useEndRole = (schoolId) =>
  useSchoolMutation((id) => api(`${schoolPath(schoolId)}/memberships/${id}`, { method: 'DELETE' }))

/** Rollar daraxti. `editable`, `assignable` — kirgan odam shu rol bilan nima qila olishi. */
export const useSchoolRoles = (schoolId, enabled = true) =>
  useQuery({
    queryKey: ['schools', schoolId, 'roles'],
    queryFn: ({ signal }) => api(`${schoolPath(schoolId)}/roles`, { signal }),
    enabled,
  })

/** `id` bo‘lmasa yangi rol qo‘shadi. */
export const useSaveRole = (schoolId, id) =>
  useSchoolMutation((body) =>
    api(`${schoolPath(schoolId)}/roles${id ? `/${id}` : ''}`, { method: id ? 'PUT' : 'POST', body }),
  )

export const useDeleteRole = (schoolId) =>
  useSchoolMutation((id) => api(`${schoolPath(schoolId)}/roles/${id}`, { method: 'DELETE' }))

/** A’zoning maktabdagi profili. Doiradan tashqaridagi odam 404. */
export const useMember = (schoolId, publicId) =>
  useQuery({
    queryKey: ['schools', schoolId, 'members', publicId],
    queryFn: ({ signal }) => api(`${schoolPath(schoolId)}/members/${encodeURIComponent(publicId)}`, { signal }),
    refetchInterval: pollEvery(15_000),
  })
