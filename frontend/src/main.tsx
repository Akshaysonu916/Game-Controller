import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ThemeProvider, SettingsProvider, MappingProvider } from './context'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <SettingsProvider>
        <MappingProvider>
          <App />
        </MappingProvider>
      </SettingsProvider>
    </ThemeProvider>
  </StrictMode>,
)

