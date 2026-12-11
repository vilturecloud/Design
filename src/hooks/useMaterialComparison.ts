import { useState } from 'react'

import type { MaterialLabState } from '../types/materialLab'

type SurfaceAssignments = MaterialLabState['surfaces']

export function useMaterialComparison() {
  const [reference, setReference] = useState<SurfaceAssignments | null>(null)

  const [split, setSplit] = useState(50)

  const isComparing = reference !== null

  function startComparison(surfaces: SurfaceAssignments) {
    setReference(structuredClone(surfaces))
    setSplit(50)
  }

  function updateReference(surfaces: SurfaceAssignments) {
    setReference(structuredClone(surfaces))
  }

  function stopComparison() {
    setReference(null)
    setSplit(50)
  }

  function updateSplit(value: number) {
    setSplit(Math.max(0, Math.min(100, value)))
  }

  return {
    reference,
    split,
    isComparing,

    startComparison,
    updateReference,
    stopComparison,
    updateSplit,
  }
}
