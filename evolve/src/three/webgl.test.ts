// @vitest-environment happy-dom
import { describe, expect, it, vi, afterEach } from 'vitest'
import { supportsWebGL } from './webgl'

const originalCreateElement = document.createElement.bind(document)

function mockCanvas(getContext: (type: string) => unknown) {
  vi.spyOn(document, 'createElement').mockImplementation(((tag: string) => {
    if (tag === 'canvas') {
      return { getContext } as unknown as HTMLCanvasElement
    }
    return originalCreateElement(tag)
  }) as typeof document.createElement)
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('supportsWebGL', () => {
  it('returns true when webgl2 context is available', () => {
    mockCanvas(() => ({}))
    expect(supportsWebGL()).toBe(true)
  })

  it('returns true when only legacy webgl is available', () => {
    mockCanvas((type: string) => (type === 'webgl' ? {} : null))
    expect(supportsWebGL()).toBe(true)
  })

  it('returns false when no context is available', () => {
    mockCanvas(() => null)
    expect(supportsWebGL()).toBe(false)
  })

  it('returns false when context creation throws', () => {
    mockCanvas(() => {
      throw new Error('blocked')
    })
    expect(supportsWebGL()).toBe(false)
  })
})
