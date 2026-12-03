import Image from 'next/image'

type Props = {
  src: string
  alt: string
  priority?: boolean
  sizes?: string
  /** 0–100. Fading is wired in S7; until then the memory stays clear. */
  integrity?: number
}

/** Exhibit image frame. Only the image fades, never the text around it. */
export function MemoryFrame({ src, alt, priority, sizes = '(min-width: 1152px) 1120px, 100vw', integrity }: Props) {
  return (
    <figure className="memory-frame m-0" data-integrity={integrity}>
      <Image
        src={src}
        alt={alt}
        width={1200}
        height={750}
        priority={priority}
        sizes={sizes}
        className="h-auto w-full rounded-lg"
      />
    </figure>
  )
}
