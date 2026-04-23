import type { AppProps } from 'next/app'
import { Toaster } from 'react-hot-toast'
import '../styles/globals.css'

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Component {...pageProps} />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1a1a2e',
            color: '#e5e7eb',
            border: '1px solid rgba(42,42,74,0.8)',
            borderRadius: '8px',
          },
          success: {
            iconTheme: { primary: '#22c55e', secondary: '#0f0f1e' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#0f0f1e' },
          },
        }}
      />
    </>
  )
}
