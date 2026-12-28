import Image from 'next/image'
import Link from 'next/link'
import { books } from '@/content/books'

export function ShelfPick() {
  const book = books.find(item => item.readingStatus === 'reading')
  if (!book) return null

  return (
    <section className="reading">
      <h2>Currently reading</h2>
      <Link href={`/books/${book.slug}/`}>
        <Image src={book.cover.src} alt="" width={44} height={58} />
        <span>
          <strong>{book.title}</strong>
          <small>{book.authors.join(' & ')}</small>
        </span>
      </Link>
    </section>
  )
}
