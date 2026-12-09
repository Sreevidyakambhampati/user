import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { PageLoading } from './components/ui/States'

const Home = lazy(() => import('./pages/Home'))
const About = lazy(() => import('./pages/About'))
const Journey = lazy(() => import('./pages/Journey'))
const PublicService = lazy(() => import('./pages/PublicService'))
const Events = lazy(() => import('./pages/Events'))
const EventDetail = lazy(() => import('./pages/EventDetail'))
const Updates = lazy(() => import('./pages/Updates'))
const UpdateDetail = lazy(() => import('./pages/UpdateDetail'))
const Gallery = lazy(() => import('./pages/Gallery'))
const Social = lazy(() => import('./pages/Social'))
const Appointments = lazy(() => import('./pages/Appointments'))
const Connect = lazy(() => import('./pages/Connect'))
const ThankYou = lazy(() => import('./pages/ThankYou'))
const Privacy = lazy(() => import('./pages/Misc').then((m) => ({ default: m.Privacy })))
const NotFound = lazy(() => import('./pages/Misc').then((m) => ({ default: m.NotFound })))

const page = (El) => <Suspense fallback={<PageLoading />}><El /></Suspense>

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: page(Home) },
      { path: 'about', element: page(About) },
      { path: 'journey', element: page(Journey) },
      { path: 'public-service', element: page(PublicService) },
      { path: 'events', element: page(Events) },
      { path: 'events/:slug', element: page(EventDetail) },
      { path: 'updates', element: page(Updates) },
      { path: 'updates/:slug', element: page(UpdateDetail) },
      { path: 'gallery', element: page(Gallery) },
      { path: 'social', element: page(Social) },
      { path: 'appointments', element: page(Appointments) },
      { path: 'connect', element: page(Connect) },
      { path: 'connect/thank-you', element: page(ThankYou) },
      { path: 'privacy', element: page(Privacy) },
      { path: '*', element: page(NotFound) },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
