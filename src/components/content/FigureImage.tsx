/** Illustrative photo/diagram sourced from Wikimedia Commons (freely licensed).
 *  Rendered on a light backing panel regardless of site theme, since most
 *  Commons diagrams assume a white background with dark text/lines. */
export default function FigureImage({
  src,
  alt,
  caption,
  sourceHref,
}: {
  src: string
  alt: string
  caption: string
  sourceHref: string
}) {
  return (
    <figure className="mt-4 overflow-hidden rounded-xl border border-line bg-white p-4">
      <img src={src} alt={alt} loading="lazy" className="mx-auto block h-auto max-h-[340px] w-auto max-w-full object-contain" />
      <figcaption className="mt-2.5 text-center font-mono text-[11px] text-neutral-500">
        {caption} ·{' '}
        <a href={sourceHref} target="_blank" rel="noopener noreferrer" className="text-neutral-500 underline underline-offset-2 hover:text-net">
          source: Wikimedia Commons
        </a>
      </figcaption>
    </figure>
  )
}
