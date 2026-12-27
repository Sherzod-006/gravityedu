import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/http.js'

/**
 * Kirgan shaxsga rol berilgan maktablar. Ro‘yxat kelmaguncha yoki roli yo‘q odamda bo‘sh:
 * kabinetga oid qismlar unda umuman chiqmaydi.
 */
export const useMySchools = () =>
  useQuery({
    queryKey: ['schools', 'mine'],
    queryFn: ({ signal }) => api('/me/schools', { signal }),
  }).data?.items ?? []

/** Maktab va shu yerdagi rollar. A’zo bo‘lmasa `SCHOOL_ACCESS_DENIED` (403). */
export const useWorkspace = (schoolId) =>
  useQuery({
    queryKey: ['schools', schoolId, 'workspace'],
    queryFn: ({ signal }) => api(`/schools/${encodeURIComponent(schoolId)}/workspace`, { signal }),
  })
