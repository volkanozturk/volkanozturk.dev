import Image from 'next/image'
import { Computer } from 'lucide-react'

/** Each project's own mark, taken from its site or channel. OldByte has none and uses an icon. */
export function ProductMark({ slug }: { slug: string }) {
  if (slug === 'oldbyte') return <Computer className="product-mark" strokeWidth={1.5} aria-hidden />
  if (slug === 'atlas-and-wonder') {
    return <Image className="product-mark" src="/images/projects/atlas-and-wonder-mark.webp" width={132} height={132} alt="" />
  }
  if (slug === 'straatgoed') {
    return (
      <svg className="product-mark" viewBox="-6 -7 55 55" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><rect x="-6" y="-7" width="55" height="55" rx="11" fill="#faf8ee"/><path fill="#121e40" d="M0 39V13l6-6 6 6v26zm15 0V9h2V5h2V1h5v4h2v4h2v30zm16 0V16l6-6 6 6v23z"/><path stroke="#faf8ee" strokeWidth="3" strokeDasharray="4 4" d="M6 17v19M21.5 10v26M37 18v18"/></svg>
    )
  }
  if (slug === 'neyimizmeshur') {
    return (
      <svg className="product-mark" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="-18 -14 100 100"><rect x="-18" y="-14" width="100" height="100" rx="20" fill="#f8f4ee"/><path fill="#d5633c" d="M29.5 70C13 67 3 55 3 36 3 25 5.5 15 10 7 14 12 18 18 20 25 16.5 38 19.5 54 29.5 70ZM34.5 70C51 67 61 55 61 36 61 25 58.5 15 54 7 50 12 46 18 44 25 47.5 38 44.5 54 34.5 70ZM32 3C37 10 41 18 41 28 41 40 36 50 32 60 28 50 23 40 23 28 23 18 27 10 32 3Z"/></svg>
    )
  }
  if (slug === 'owntown') {
    return (
      <svg className="product-mark" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="2" y="6" width="28" height="20" rx="6" fill="#fff" />
        <path d="M2 13v-1a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v1Z" fill="#AE1C28" />
        <path d="M2 19v1a6 6 0 0 0 6 6h16a6 6 0 0 0 6-6v-1Z" fill="#21468B" />
      </svg>
    )
  }
  if (slug !== 'huurcheck') return null
  return (
    <svg
      viewBox="0 0 64 64"
      className="product-mark"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Soft shield silhouette — fills the viewBox for presence at small sizes */}
      <path
        d="M14 7 H50 A7 7 0 0 1 57 14 V30 Q57 49 32 61 Q7 49 7 30 V14 A7 7 0 0 1 14 7 Z"
        fill="#0F3D2E"
      />
      {/* White H monogram */}
      <g fill="#ffffff">
        <rect x="21.5" y="18" width="4.8" height="25" rx="1.5" />
        <rect x="37.7" y="18" width="4.8" height="25" rx="1.5" />
        <rect x="21.5" y="28" width="21" height="4.8" rx="1.5" />
      </g>
      {/* Warm-orange check over the right side of the H */}
      <path
        d="M34 30 L39.5 35.8 L52.5 18.5"
        fill="none"
        stroke="#F26B1D"
        strokeWidth="5.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
