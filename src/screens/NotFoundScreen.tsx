import { Link } from 'react-router'
import { Photo } from '../components/ui/Photo'
import { PHOTOS } from '../data/photos'

export function NotFoundScreen() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <Photo photo={PHOTOS.wrongAisle} priority sizes="(min-width: 32rem) 30rem, 100vw" className="rotate-[-1.5deg]" />
      <h1 className="display mt-10 text-6xl">Wrong aisle</h1>
      <p className="mt-4 text-ink-2">There’s nothing on this shelf. The pairs are this way.</p>
      <Link to="/" className="btn btn-ink mt-8">
        Back to the shelf
      </Link>
    </div>
  )
}
