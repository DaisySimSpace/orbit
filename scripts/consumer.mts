import orbit, { type OrbitAPI, type Transit, type ObserveResult, type ObserverLocation } from '@daisyspace/orbit'

const sdk: OrbitAPI = orbit
declare const tle: string
const station: ObserverLocation = [0, 90, 0]
const previous: number = sdk.setIterationLimit()
sdk.setIterationLimit('auto')
sdk.setMax(previous)
const point: ObserveResult | null = sdk.observeAt(tle, station, new Date())
const passes: Transit[] = sdk.findTransits(tle, station, 0, 1000, 4, 2)
const windows: number[][] = sdk.satelliteVisibilityWindows(tle, tle, 0, 1000, 1)
// @ts-expect-error Only 'auto' selects an automatic budget.
sdk.setIterationLimit('99999')
// @ts-expect-error Propagation can fail.
const unguarded: ObserveResult = sdk.observeAt(tle, station, 0)
// @ts-expect-error Numeric strings are not valid elevation masks.
sdk.findTransits(tle, station, 0, 1000, '4')
