import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import { ToastProvider } from '../components/Toast.jsx'

function createQueryClient() {
  // Sessiya boshqa joyda tugagan: holat yangilanadi va sahifa kirish formasini ko‘rsatadi.
  const onError = (error) => {
    if (error.status === 401) client.invalidateQueries({ queryKey: ['session'] })
  }
  const client = new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions: {
      queries: {
        // 4xx takrorlansa ham o‘zgarmaydi, faqat aloqa va server xatosi qayta uriniladi.
        retry: (count, error) => count < 2 && !(error.status >= 400 && error.status < 500),
      },
    },
  })
  return client
}

export function Providers({ children }) {
  const [queryClient] = useState(createQueryClient)
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>{children}</ToastProvider>
    </QueryClientProvider>
  )
}
