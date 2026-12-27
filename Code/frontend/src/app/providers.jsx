import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import { ToastProvider } from '../components/Toast.jsx'

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // 4xx takrorlansa ham o‘zgarmaydi, faqat aloqa va server xatosi qayta uriniladi.
        retry: (count, error) => count < 2 && !(error.status >= 400 && error.status < 500),
      },
    },
  })
}

export function Providers({ children }) {
  const [queryClient] = useState(createQueryClient)
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>{children}</ToastProvider>
    </QueryClientProvider>
  )
}
