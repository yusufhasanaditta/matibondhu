import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { LangProvider, ThemeProvider, ToastProvider } from './context/AppContext'
import { DataProvider } from './context/DataContext'
import { StoreProvider } from './context/StoreContext'
import './hooks/useInstall'
import { SensorProvider } from './hooks/useSensors'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <LangProvider>
          <ToastProvider>
            <StoreProvider>
              <DataProvider>
                <SensorProvider>
                  <App />
                </SensorProvider>
              </DataProvider>
            </StoreProvider>
          </ToastProvider>
        </LangProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)

// Offline support + installability (production builds only).
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
}
