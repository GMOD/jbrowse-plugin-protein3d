import { autorun, observable, runInAction } from 'mobx'
import { Camera } from 'molstar/lib/mol-canvas3d/camera'
import { Canvas3DParams } from 'molstar/lib/mol-canvas3d/canvas3d'
import { Vec3 } from 'molstar/lib/mol-math/linear-algebra/3d/vec3'
import { now } from 'molstar/lib/mol-util/now'
import { ParamDefinition } from 'molstar/lib/mol-util/param-definition'
import { BehaviorSubject } from 'rxjs'
import { expect, test, vi } from 'vitest'

import { keepSavedCamera, liveCamera } from './savedCamera'

import type { SavedCamera } from './savedCamera'
import type {
  Canvas3D,
  Canvas3DCameraResetOptions,
  Canvas3DProps,
} from 'molstar/lib/mol-canvas3d/canvas3d'

vi.mock('./loadMolstar', async () => {
  const { Canvas3DParams } = await import('molstar/lib/mol-canvas3d/canvas3d')
  const { Vec3 } = await import('molstar/lib/mol-math/linear-algebra')
  return { default: async () => ({ Canvas3DParams, Vec3 }) }
})

/**
 * Mol*'s canvas as a camera sees it: its default props, a scene of `radius`,
 * and a reset resolved at the next commit, which the latest request wins and
 * which lays its snapshot over the camera's last state and the scene's radius,
 * as resolveCameraReset does, so a fog or clipping a snapshot leaves out
 * carries over.
 */
function standInCanvas() {
  let props: Canvas3DProps = ParamDefinition.getDefaultValues(Canvas3DParams)
  let state = Camera.createDefaultSnapshot()
  let requested: Canvas3DCameraResetOptions | undefined
  const commited = new BehaviorSubject(now())
  const scene = { boundingSphereVisible: { center: Vec3(), radius: 40 } }
  const live = {
    get state() {
      return state
    },
    transition: { inTransition: false, target: state },
  }
  return {
    commited,
    scene,
    live,
    // fog and clipping are read off the camera, as Mol*'s getProps does
    get props(): Canvas3DProps {
      return {
        ...props,
        cameraFog:
          state.fog > 0
            ? { name: 'on', params: { intensity: state.fog } }
            : { name: 'off', params: {} },
        cameraClipping: { ...props.cameraClipping, far: state.clipFar },
      }
    },
    get state() {
      return state
    },
    /** the reader's own movement, as Mol*'s trackball writes it */
    move(change: Partial<Camera.Snapshot>) {
      state = { ...state, ...change }
    },
    commit() {
      const snapshot =
        typeof requested?.snapshot === 'function'
          ? requested.snapshot(scene as never, live as never)
          : requested?.snapshot
      if (requested) {
        const { radius } = scene.boundingSphereVisible
        state = Camera.copySnapshot(
          Camera.copySnapshot(Camera.createDefaultSnapshot(), state),
          { radius, ...snapshot, radiusMax: radius },
        )
      }
      requested = undefined
      commited.next(now())
    },
    setProps(change: Parameters<Canvas3D['setProps']>[0]) {
      if (typeof change !== 'function') {
        props = { ...props, camera: { ...props.camera, ...change.camera } }
      }
    },
    requestCameraReset(options?: Canvas3DCameraResetOptions) {
      requested = { ...requested, ...options }
    },
  }
}

function keptView(camera: SavedCamera | undefined) {
  const canvas = standInCanvas()
  const view = observable(
    { plugin: { canvas3d: canvas }, camera, cameraRequests: 0, settled: true },
    { plugin: false },
  )
  const failures: unknown[] = []
  const dispose = autorun(
    keepSavedCamera(view, () => e => {
      failures.push(e)
    }),
  )
  return { canvas, view, failures, dispose }
}

const CLIPPED: SavedCamera = {
  position: [0, 0, 50],
  target: [0, 0, 0],
  up: [0, 1, 0],
  radius: 8,
  mode: 'orthographic',
}

/** Lets the reaction's promises run and the canvas draw a few frames */
async function settle(canvas: ReturnType<typeof standInCanvas>) {
  for (let frame = 0; frame < 3; frame++) {
    await new Promise(resolve => setTimeout(resolve, 0))
    canvas.commit()
  }
}

test('a fixed camera turns off automatic framing and, with a radius, the fog', async () => {
  const { canvas, dispose } = keptView(CLIPPED)
  await settle(canvas)
  expect(canvas.props.camera.manualReset).toBe(true)
  expect(canvas.state.fog).toBe(0)
  expect(canvas.state.radius).toBe(8)
  dispose()
})

// a reset leaves the fog the clipped camera set, so clearing the camera has
// to put the canvas's own back along with Mol*'s framing and projection
test("clearing the camera hands Mol* back its framing, projection and the canvas's fog", async () => {
  const { canvas, view, failures, dispose } = keptView(CLIPPED)
  await settle(canvas)
  runInAction(() => {
    view.camera = undefined
  })
  await settle(canvas)
  expect(canvas.state.fog).toBe(15)
  expect(canvas.state.clipFar).toBe(
    Canvas3DParams.cameraClipping.defaultValue.far,
  )
  expect(canvas.props.camera.manualReset).toBe(
    Canvas3DParams.camera.defaultValue.manualReset,
  )
  expect(canvas.props.camera.manualReset).toBe(false)
  expect(canvas.props.camera.mode).toBe(Canvas3DParams.camera.defaultValue.mode)
  expect(failures).toEqual([])
  dispose()
})

test('a camera without a radius keeps the fog a clipped one turned off', async () => {
  const { canvas, view, dispose } = keptView(CLIPPED)
  await settle(canvas)
  runInAction(() => {
    view.camera = { ...CLIPPED, radius: undefined }
  })
  await settle(canvas)
  expect(canvas.state.fog).toBeGreaterThan(0)
  expect(canvas.props.camera.manualReset).toBe(true)
  dispose()
})

test('a view that never fixed a camera leaves the canvas alone', async () => {
  const { canvas, view, dispose } = keptView(undefined)
  const reset = vi.spyOn(canvas, 'requestCameraReset')
  runInAction(() => {
    view.settled = false
  })
  await settle(canvas)
  expect(reset).not.toHaveBeenCalled()
  dispose()
})

test('a camera waits for every structure to load', async () => {
  const { canvas, view, dispose } = keptView(CLIPPED)
  await settle(canvas)
  runInAction(() => {
    view.settled = false
  })
  const reset = vi.spyOn(canvas, 'requestCameraReset')
  runInAction(() => {
    view.camera = { ...CLIPPED, radius: 4 }
  })
  await settle(canvas)
  expect(reset).not.toHaveBeenCalled()
  runInAction(() => {
    view.settled = true
  })
  await settle(canvas)
  expect(canvas.state.radius).toBe(4)
  dispose()
})

const ROTATED = { position: Vec3.create(50, 0, 0), up: Vec3.create(0, 0, 1) }

type KeptView = ReturnType<typeof keptView>

/** Loads the view's structures again, as a chain pick or an added one does */
async function resettle(
  { canvas, view }: KeptView,
  change: Partial<Pick<KeptView['view'], 'camera'>> = {},
) {
  runInAction(() => {
    view.settled = false
    Object.assign(view, change)
  })
  await settle(canvas)
  runInAction(() => {
    view.settled = true
  })
  await settle(canvas)
}

test("a rotated camera stays when the structures settle again, clipped to the scene's new size", async () => {
  const kept = keptView({ ...CLIPPED, radius: undefined })
  const { canvas, dispose } = kept
  await settle(canvas)
  expect([...canvas.state.position]).toEqual([0, 0, 50])
  expect(canvas.state.radius).toBe(40)
  canvas.move(ROTATED)
  canvas.scene.boundingSphereVisible.radius = 90
  await resettle(kept)
  expect([...canvas.state.position]).toEqual([50, 0, 0])
  expect([...canvas.state.up]).toEqual([0, 0, 1])
  expect(canvas.state).toMatchObject({ radius: 90, radiusMax: 90 })
  dispose()
})

test('a camera on its way elsewhere when the structures settle gets there', async () => {
  const kept = keptView(CLIPPED)
  const { canvas, dispose } = kept
  await settle(canvas)
  canvas.live.transition = {
    inTransition: true,
    target: { ...canvas.state, ...ROTATED },
  }
  await resettle(kept)
  expect([...canvas.state.position]).toEqual([50, 0, 0])
  dispose()
})

test('a saved radius still clips a larger scene', async () => {
  const kept = keptView(CLIPPED)
  const { canvas, dispose } = kept
  await settle(canvas)
  canvas.scene.boundingSphereVisible.radius = 90
  await resettle(kept)
  expect(canvas.state).toMatchObject({ radius: 8, radiusMax: 90, fog: 0 })
  dispose()
})

// Mol* keeps one request, resolved once the whole scene is on the canvas
test('structures settling twice before a commit still get the saved camera', async () => {
  const { canvas, view, dispose } = keptView(CLIPPED)
  runInAction(() => {
    view.settled = false
  })
  runInAction(() => {
    view.settled = true
  })
  await settle(canvas)
  expect([...canvas.state.position]).toEqual([0, 0, 50])
  dispose()
})

// a restored snapshot is parsed again, so its camera is equal and not the same
test('an undo that reloads the structures under the same camera leaves the reader where they are', async () => {
  const kept = keptView(CLIPPED)
  const { canvas, dispose } = kept
  await settle(canvas)
  canvas.move(ROTATED)
  await resettle(kept, { camera: { ...CLIPPED } })
  expect([...canvas.state.position]).toEqual([50, 0, 0])
  await resettle(kept, { camera: { ...CLIPPED, position: [0, 30, 0] } })
  expect([...canvas.state.position]).toEqual([0, 30, 0])
  dispose()
})

test('asking again for the camera in place, or restoring a cleared one, applies it', async () => {
  const kept = keptView(CLIPPED)
  const { canvas, view, dispose } = kept
  await settle(canvas)
  canvas.move(ROTATED)
  runInAction(() => {
    view.cameraRequests++
  })
  await settle(canvas)
  expect([...canvas.state.position]).toEqual([0, 0, 50])
  // with an added structure in the same change
  canvas.move(ROTATED)
  runInAction(() => {
    view.cameraRequests++
  })
  await resettle(kept)
  expect([...canvas.state.position]).toEqual([0, 0, 50])
  const { camera } = view
  for (const next of [undefined, camera]) {
    canvas.move(ROTATED)
    runInAction(() => {
      view.camera = next
    })
    await settle(canvas)
  }
  expect([...canvas.state.position]).toEqual([0, 0, 50])
  dispose()
})

// the structures settle again and, before a commit, the camera changes
test.each([
  ['cleared', undefined],
  ['replaced', { ...CLIPPED, radius: undefined }],
])(
  'a clip waiting on a commit is called off when the camera is %s',
  async (_, next) => {
    const { canvas, view, dispose } = keptView(CLIPPED)
    await settle(canvas)
    runInAction(() => {
      view.settled = false
    })
    runInAction(() => {
      view.settled = true
    })
    runInAction(() => {
      view.camera = next
    })
    await settle(canvas)
    expect(canvas.state).toMatchObject({ radius: 40, fog: 15 })
    dispose()
  },
)

function canvasAt(snapshot: Partial<Camera.Snapshot>, sceneRadius: number) {
  return {
    camera: {
      state: Camera.copySnapshot(Camera.createDefaultSnapshot(), snapshot),
    },
    boundingSphereVisible: { radius: sceneRadius },
  }
}

test('the live camera reads back as plain triples', () => {
  expect(
    liveCamera(
      canvasAt(
        {
          mode: 'orthographic',
          position: Vec3.create(74.7, 116.7, -65.4),
          target: Vec3.create(91.1, 94.2, -46.2),
          up: Vec3.create(0, 0, 1),
          radius: 8,
        },
        40,
      ),
    ),
  ).toEqual({
    mode: 'orthographic',
    position: [74.7, 116.7, -65.4],
    target: [91.1, 94.2, -46.2],
    up: [0, 0, 1],
    radius: 8,
  })
})

// a camera without a radius clips to the scene's, so that radius is the
// default a saved camera leaves out, and with it the fog stays on
test('a camera that clips to the whole scene saves no radius', () => {
  expect(liveCamera(canvasAt({ radius: 40 }, 40))).not.toHaveProperty('radius')
})
