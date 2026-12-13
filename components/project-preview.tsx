'use client'

import { useRef, type ReactNode } from 'react'
import { Expand, X } from 'lucide-react'

export function ProjectPreview({ title, children }: { title: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button className="product-stage" type="button" aria-label={`Enlarge ${title} preview`}
        aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        {children}
        <Expand aria-hidden />
      </button>
      <dialog className="product-dialog" ref={dialog} aria-label={`${title} preview`}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
        <div>
          <header>
            {title}
            <button type="button" aria-label="Close preview" onClick={() => dialog.current?.close()}>
              <X aria-hidden />
            </button>
          </header>
          {children}
        </div>
      </dialog>
    </>
  )
}
