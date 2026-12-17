import { photoUrl, type BrandPhoto } from '../../data/photos'

const WIDTHS = [480, 800, 1200, 1600]

/**
 * A framed editorial photo: ink border, a sunk-paper placeholder while it
 * loads, and a small mono caption like a contact-sheet label. If the image
 * fails, the frame stays and the caption still reads, so layout never jumps.
 */
export function Photo({
  photo,
  sizes,
  className = '',
  frameClassName = 'aspect-[4/3]',
  priority = false,
  caption = true,
}: {
  photo: BrandPhoto
  sizes: string
  className?: string
  frameClassName?: string
  priority?: boolean
  caption?: boolean
}) {
  return (
    <figure className={className}>
      <div className={`relative overflow-hidden rounded-xs border-2 border-ink bg-sunk ${frameClassName}`}>
        <img
          src={photoUrl(photo.id, 800)}
          srcSet={WIDTHS.map((w) => `${photoUrl(photo.id, w)} ${w}w`).join(', ')}
          sizes={sizes}
          alt={photo.alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: photo.focus }}
        />
      </div>
      {caption && <figcaption className="label-mono mt-2 text-ink-3">{photo.caption}</figcaption>}
    </figure>
  )
}
