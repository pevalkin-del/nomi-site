export type HeaderScrollState = {
  position: number
  direction: number
  distance: number
  hidden: boolean
}

export const HEADER_SCROLL_THRESHOLD = 8

export function createHeaderScrollState(position: number): HeaderScrollState {
  return { position, direction: 0, distance: 0, hidden: false }
}

/** Порог накапливается в одном направлении; смена направления сбрасывает его. */
export function updateHeaderScroll(
  state: HeaderScrollState,
  position: number,
  keepVisible: boolean,
): HeaderScrollState {
  position = Math.max(0, position)
  if (keepVisible) return createHeaderScrollState(position)
  const delta = position - state.position
  if (delta === 0) return state
  const direction = Math.sign(delta)
  const distance =
    direction === state.direction
      ? state.distance + Math.abs(delta)
      : Math.abs(delta)
  return {
    position,
    direction,
    distance,
    hidden: distance >= HEADER_SCROLL_THRESHOLD ? direction > 0 : state.hidden,
  }
}
