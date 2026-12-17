import { Bell, BarChart3, Bot, Cpu, Home, LayoutDashboard, MessageCircle, Settings, ShieldCheck, Sprout, Thermometer, Tractor } from 'lucide-react'

export const sideNav = [
  { to: '/app', end: true, icon: LayoutDashboard, label: { bn: 'ড্যাশবোর্ড', en: 'Dashboard' } },
  { to: '/app/farm', icon: Sprout, label: { bn: 'আমার খামার', en: 'My Farm' } },
  { to: '/app/soil-weather', icon: Thermometer, label: { bn: 'মাটি ও আবহাওয়া', en: 'Soil & Weather' } },
  { to: '/app/sensors', icon: Cpu, label: { bn: 'সেন্সর', en: 'Sensors' } },
  { to: '/app/assistant', icon: MessageCircle, label: { bn: 'এআই সহকারী', en: 'AI Assistant' } },
  { to: '/app/health', icon: ShieldCheck, label: { bn: 'স্বাস্থ্য ও নিরাপত্তা', en: 'Health & Safety' } },
  { to: '/app/alerts', icon: Bell, label: { bn: 'সতর্কবার্তা', en: 'Alerts' } },
  { to: '/app/reports', icon: BarChart3, label: { bn: 'রিপোর্ট', en: 'Reports' } },
  { to: '/app/settings', icon: Settings, label: { bn: 'সেটিংস', en: 'Settings' } },
]

export const topNav = [
  { to: '/app', end: true, icon: Home, label: { bn: 'হোম', en: 'Home' } },
  { to: '/app/farm', icon: Tractor, label: { bn: 'খামার', en: 'Farm' } },
  { to: '/app/sensors', icon: Cpu, label: { bn: 'সেন্সর', en: 'Sensors' } },
  { to: '/app/health', icon: ShieldCheck, label: { bn: 'স্বাস্থ্য ও নিরাপত্তা', en: 'Health & Safety' } },
  { to: '/app/alerts', icon: BarChart3, label: { bn: 'সতর্কতা ও রিপোর্ট', en: 'Alerts & Reports' } },
  { to: '/app/settings', icon: Settings, label: { bn: 'সেটিংস', en: 'Settings' } },
]

export const bottomNav = [
  { to: '/app', end: true, icon: Home, label: { bn: 'হোম', en: 'Home' } },
  { to: '/app/farm', icon: Sprout, label: { bn: 'খামার', en: 'Farm' } },
  { to: '/app/assistant', icon: Bot, label: { bn: 'এআই', en: 'AI' }, center: true },
  { to: '/app/health', icon: ShieldCheck, label: { bn: 'স্বাস্থ্য', en: 'Health' } },
]
