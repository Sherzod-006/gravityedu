import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/http.js'

export const useMySchools = () =>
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
