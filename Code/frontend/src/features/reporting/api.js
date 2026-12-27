import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/http.js'

/** Maktab ko‘rsatkichlari. Faqat administrator va direktorga ochiq. */
export const useStatistics = (schoolId) =>
  useQuery({
    queryKey: ['schools', schoolId, 'statistics'],
    queryFn: ({ signal }) => api(`/schools/${encodeURIComponent(schoolId)}/statistics`, { signal }),
  })
