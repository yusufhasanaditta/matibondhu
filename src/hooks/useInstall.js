import { useEffect, useState } from 'react'

// Capture the browser's install prompt as early as possible (imported from main.jsx).
let deferred = null
const listeners = new Set()
const notify = () => listeners.forEach((fn) => fn())

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    notify()
  })
}

export function detectPlatform() {
  const ua = navigator.userAgent
  if (/android/i.test(ua)) return 'android'
  if (/iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios'
  if (/windows/i.test(ua)) return 'windows'
  if (/mac os/i.test(ua)) return 'mac'
  if (/cros/i.test(ua)) return 'chromeos'
  if (/linux/i.test(ua)) return 'linux'
  return 'other'
}

export function useInstall() {
  const [, force] = useState(0)
  useEffect(() => {
    const fn = () => force((x) => x + 1)
    listeners.add(fn)
    return () => listeners.delete(fn)
  }, [])
  const installed = typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true)
  const install = async () => {
    if (!deferred) return 'unavailable'
    deferred.prompt()
    const { outcome } = await deferred.userChoice
    deferred = null
    notify()
    return outcome // 'accepted' | 'dismissed'
  }
  return { canInstall: Boolean(deferred), installed, install }
}
