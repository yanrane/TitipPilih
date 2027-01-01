'use client'

import type { PointerEvent, ReactNode } from 'react'

const MAX_TILT = 9 // degrees

/** Tilts its children in 3D toward the mouse. Touch screens tilt on scroll instead (CSS). */
export function TiltStage({ children }: { children: ReactNode }) {
  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    event.currentTarget.style.setProperty('--tilt-x', `${-y * 2 * MAX_TILT}deg`)
    event.currentTarget.style.setProperty('--tilt-y', `${x * 2 * MAX_TILT}deg`)
  }

  function reset(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.removeProperty('--tilt-x')
    event.currentTarget.style.removeProperty('--tilt-y')
  }

  return (
    <div className="perspective-[1100px]" onPointerMove={tilt} onPointerLeave={reset}>
      <div className="flex justify-center py-6 transform-3d transition-transform duration-300 ease-out [transform:rotateX(var(--tilt-x,0deg))_rotateY(var(--tilt-y,0deg))] hero-scroll motion-reduce:[transform:none]">
        {children}
      </div>
    </div>
  )
}
