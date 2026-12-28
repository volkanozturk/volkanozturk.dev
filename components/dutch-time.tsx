'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'

const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Amsterdam',
  hour: '2-digit',
  minute: '2-digit',
})

function useDutchTime() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const update = () => setTime(clock.format(new Date()))
    update()
    const timer = window.setInterval(update, 10000)
    return () => window.clearInterval(timer)
  }, [])
  return time
}

export function DutchTime() {
  return <time>{useDutchTime()}</time>
}

const nextScene = { day: 'evening', evening: 'night', night: 'day' } as const

export function Canal() {
  const time = useDutchTime()
  const hour = Number(time.slice(0, 2))
  const [manual, setManual] = useState<keyof typeof nextScene>()
  const scene = manual ?? (!time ? 'day' : hour < 7 || hour >= 21 ? 'night' : hour >= 17 ? 'evening' : 'day')

  return (
    <button
      type="button"
      className="intro-art"
      data-sky={scene}
      aria-label={`Canal at ${scene}. Show ${nextScene[scene]} scene`}
      title="Change canal scene"
      onClick={() => setManual(nextScene[scene])}
    >
      <Image src="/images/canal-ink.webp" alt="" width={640} height={320} loading="eager" />
      <svg viewBox="0 0 640 320" aria-hidden="true">
        <g className="dusk">
          <circle cx="142" cy="96" r="44" fill="#ed7225" opacity=".12" />
          <circle cx="142" cy="96" r="25" fill="#ea6727" />
          <path d="M92 101h67m-20 8h61" stroke="var(--bg-page)" strokeWidth="4" />
        </g>
        <g className="moon">
          <circle cx="142" cy="96" r="30" fill="var(--bg-page)" />
          <circle cx="142" cy="96" r="23" fill="#ffd385" />
          <circle cx="152" cy="87" r="20" fill="var(--bg-page)" />
          <path
            d="M197 42v14m-7-7h14m-109 68v12m-6-6h12m132-60v10m-5-5h10"
            stroke="#dcac65"
            strokeWidth="4"
          />
        </g>
        <g className="lit" fill="#ffc16c">
          <path d="M278 120h9v24h-9zm41 48h8v23h-8zm34-52h11v25h-11zm33 0h11v25h-11zm41 17h9v17h-9zm20 0h9v17h-9zm33-12h9v23h-9zm22 42h10v22h-10z" />
        </g>
        <g stroke="var(--bg-page)" strokeWidth="4" strokeLinecap="round">
          <path className="ripple" d="M125 255h43m-20 14h64m94-18h37m46 24h74m35-22h50" />
          <path className="ripple" d="M92 262h34m78-8h66m30 18h82m28-13h34m36 13h34" />
        </g>
      </svg>
    </button>
  )
}
