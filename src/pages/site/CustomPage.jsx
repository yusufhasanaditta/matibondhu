import { useParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'
import { LeafMark } from '../../components/ui'
import Blocks from '../../components/Blocks'
import NotFound from './NotFound'

/** Public page built in Admin → Pages, served at /p/:slug. */
export default function CustomPage() {
  const { slug } = useParams()
  const { pages, loaded } = useStore()
  const page = pages.find((p) => p.slug === slug)
  if (!page) {
    return loaded ? <NotFound /> : <div className="min-h-[50vh] grid place-items-center"><LeafMark className="w-12 h-12 animate-pulse" /></div>
  }
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <Blocks blocks={page.blocks} />
    </div>
  )
}
