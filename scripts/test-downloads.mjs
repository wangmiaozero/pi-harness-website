import test from 'node:test'
import assert from 'node:assert/strict'
import { assetFor } from '../src/composables/useGithub.ts'

const asset = name => ({ name, browser_download_url: 'https://example.com/' + name })

test('selects each Mac installer by its exact architecture and never substitutes another download', () => {
  const arm = asset('Pi-Harness-2.5.3-arm64.dmg')
  const intel = asset('Pi-Harness-2.5.3-x64.dmg')
  const extras = [
    asset('Pi-Harness-2.5.3-x64-mac.zip'),
    asset('Pi-Harness-2.5.3-x64.dmg.blockmap'),
    asset('Other-2.5.3-x64.dmg'),
    asset('Pi-Harness-2.5.2.dmg')
  ]
  assert.equal(assetFor('mac-intel', [arm, ...extras]), undefined)
  assert.equal(assetFor('mac-arm', [intel, ...extras]), undefined)
  assert.equal(assetFor('mac-intel', [arm, ...extras, intel]), intel)
  assert.equal(assetFor('mac-arm', [intel, ...extras, arm]), arm)
})
