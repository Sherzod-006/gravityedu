import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/http.js'

const base = (schoolId) => `/schools/${encodeURIComponent(schoolId)}/class-groups`
// `schools` ostida: o‘quvchi yoki o‘qituvchi roli o‘zgarsa sinflar ham yangilanadi.
const key = (schoolId, ...rest) => ['schools', schoolId, 'class-groups', ...rest]

export const useClassGroups = (schoolId) =>
  useQuery({
    queryKey: key(schoolId),
    queryFn: ({ signal }) => api(base(schoolId), { signal }),
  })

export const useClassGroup = (schoolId, id) =>
  useQuery({
    queryKey: key(schoolId, id),
    queryFn: ({ signal }) => api(`${base(schoolId)}/${encodeURIComponent(id)}`, { signal }),
  })

/** Sinf rahbari bo‘la oladigan o‘qituvchilar. */
export const useTeachers = (schoolId) =>
  useQuery({
    queryKey: key(schoolId, 'teachers'),
    queryFn: ({ signal }) => api(`${base(schoolId)}/teachers`, { signal }),
  })

/** Qidiruvsiz faqat sinfi yo‘q o‘quvchilar, qidiruvda boshqa sinfdagilar ham. */
export const useCandidates = (schoolId, id, search) =>
  useInfiniteQuery({
    queryKey: key(schoolId, id, 'candidates', search),
    queryFn: ({ pageParam, signal }) => {
      const query = new URLSearchParams({ limit: 50, ...(search && { search }), ...(pageParam && { cursor: pageParam }) })
      return api(`${base(schoolId)}/${id}/candidates?${query}`, { signal })
    },
    initialPageParam: null,
    getNextPageParam: ({ nextCursor }) => nextCursor,
    placeholderData: keepPreviousData,
  })

function useClassMutation(schoolId, mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key(schoolId) }),
  })
}

/** `id` bo‘lmasa yangi sinf ochadi. */
export const useSaveClass = (schoolId, id) =>
  useClassMutation(schoolId, (body) =>
    api(id ? `${base(schoolId)}/${id}` : base(schoolId), { method: id ? 'PUT' : 'POST', body }),
  )

/** O‘chirilgan sinf qayta so‘ralmaydi, ro‘yxat sahifa almashgach yangilanadi. */
export function useDeleteClass(schoolId, id) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api(`${base(schoolId)}/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key(schoolId), exact: true }),
  })
}

export const useEnroll = (schoolId, id) =>
  useClassMutation(schoolId, (body) => api(`${base(schoolId)}/${id}/enrollments`, { method: 'POST', body }))

export const useWithdraw = (schoolId, id) =>
  useClassMutation(schoolId, (enrollmentId) =>
    api(`${base(schoolId)}/${id}/enrollments/${enrollmentId}`, { method: 'DELETE' }),
  )
