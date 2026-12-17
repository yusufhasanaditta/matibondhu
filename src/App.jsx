import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import SiteLayout from './components/layout/SiteLayout'
import { LeafMark } from './components/ui'

const Landing = lazy(() => import('./pages/site/Landing'))
const Features = lazy(() => import('./pages/site/Features'))
const HowItWorks = lazy(() => import('./pages/site/HowItWorks'))
const About = lazy(() => import('./pages/site/About'))
const Contact = lazy(() => import('./pages/site/Contact'))
const Privacy = lazy(() => import('./pages/site/Privacy'))
const Login = lazy(() => import('./pages/site/Login'))
const NotFound = lazy(() => import('./pages/site/NotFound'))
const Download = lazy(() => import('./pages/site/Download'))
const Connect = lazy(() => import('./pages/site/Connect'))
const Hardware = lazy(() => import('./pages/site/Hardware'))
const Roadmap = lazy(() => import('./pages/site/Roadmap'))
const CustomPage = lazy(() => import('./pages/site/CustomPage'))

const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'))
const AdminOverview = lazy(() => import('./pages/admin/Overview'))
const AdminFarmers = lazy(() => import('./pages/admin/Farmers'))
const AdminLeads = lazy(() => import('./pages/admin/Leads'))
const AdminCalls = lazy(() => import('./pages/admin/Calls'))
const AdminBroadcast = lazy(() => import('./pages/admin/Broadcast'))
const AdminDevices = lazy(() => import('./pages/admin/Devices'))
const AdminKnowledge = lazy(() => import('./pages/admin/Knowledge'))
const AdminContent = lazy(() => import('./pages/admin/ContentEditor'))
const AdminPages = lazy(() => import('./pages/admin/Pages'))
const AdminDownloads = lazy(() => import('./pages/admin/Downloads'))
const AdminSettings = lazy(() => import('./pages/admin/DataSettings'))

const Dashboard = lazy(() => import('./pages/app/Dashboard'))
const MyFarm = lazy(() => import('./pages/app/MyFarm'))
const SoilWeather = lazy(() => import('./pages/app/SoilWeather'))
const Sensors = lazy(() => import('./pages/app/Sensors'))
const Assistant = lazy(() => import('./pages/app/Assistant'))
const Health = lazy(() => import('./pages/app/Health'))
const Alerts = lazy(() => import('./pages/app/Alerts'))
const Reports = lazy(() => import('./pages/app/Reports'))
const Settings = lazy(() => import('./pages/app/Settings'))

function Loader() {
  return (
    <div className="min-h-[60vh] grid place-items-center" role="status" aria-label="Loading">
      <LeafMark className="w-12 h-12 animate-pulse" />
    </div>
  )
}

export default function App() {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<Landing />} />
          <Route path="features" element={<Features />} />
          <Route path="how-it-works" element={<HowItWorks />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="download" element={<Download />} />
          <Route path="connect" element={<Connect />} />
          <Route path="hardware" element={<Hardware />} />
          <Route path="roadmap" element={<Roadmap />} />
          <Route path="p/:slug" element={<CustomPage />} />
        </Route>
        <Route path="login" element={<Login />} />
        <Route path="app" element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="farm" element={<MyFarm />} />
          <Route path="soil-weather" element={<SoilWeather />} />
          <Route path="sensors" element={<Sensors />} />
          <Route path="assistant" element={<Assistant />} />
          <Route path="health" element={<Health />} />
          <Route path="alerts" element={<Alerts />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminOverview />} />
          <Route path="farmers" element={<AdminFarmers />} />
          <Route path="leads" element={<AdminLeads />} />
          <Route path="calls" element={<AdminCalls />} />
          <Route path="broadcast" element={<AdminBroadcast />} />
          <Route path="devices" element={<AdminDevices />} />
          <Route path="knowledge" element={<AdminKnowledge />} />
          <Route path="content" element={<AdminContent />} />
          <Route path="pages" element={<AdminPages />} />
          <Route path="downloads" element={<AdminDownloads />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
