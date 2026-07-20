import { copyFileSync } from 'node:fs'

/**
 * Start every run from a pristine throwaway DB so the committed dev db.json is
 * never touched. Per-test resets (POST /__reset__ in beforeEach) keep
 * individual tests independent; this just guarantees a clean file on disk
 * before the API server boots.
 */
export default function globalSetup() {
  copyFileSync('db.seed.json', 'db.e2e.json')
}
