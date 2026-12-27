import assert from 'node:assert/strict'
import { test } from 'node:test'
import { opensLater } from './studentJobs.js'

test('a job opens on its first date', () => {
  assert.equal(opensLater({ applyStart: '2027-01-02' }, '2027-01-01'), true)
  assert.equal(opensLater({ applyStart: '2027-01-01' }, '2027-01-01'), false)
  assert.equal(opensLater({ applyStart: '2026-12-31' }, '2027-01-01'), false)
  assert.equal(opensLater({ applyStart: null }, '2027-01-01'), false)
})
