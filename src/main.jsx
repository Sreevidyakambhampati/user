import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { LanguageProvider } from './i18n/LanguageContext'
import { ContentProvider } from './context/ContentContext'
import { ToastProvider } from './components/ui/Toast'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LanguageProvider>
      <ContentProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </ContentProvider>
    </LanguageProvider>
  </StrictMode>,
)
