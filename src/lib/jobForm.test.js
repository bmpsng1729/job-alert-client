import assert from 'node:assert/strict'
import { test } from 'node:test'
import { emptyPost, hiddenPostWarning } from './jobForm.js'

const HIDDEN = 'Students will not see this post yet, because we do not ask for a subject.'

function postWith(...qualifications) {
  return { ...emptyPost(), qualifications }
}

const open = { level: 'UG', discipline: '', minPercentage: '' }
const withSubject = { level: 'UG', discipline: 'Law', minPercentage: '' }
const withMarks = { level: 'UG', discipline: '', minPercentage: '50' }

test('no warning when no subject is needed', () => {
  assert.equal(hiddenPostWarning(emptyPost()), '')
  assert.equal(hiddenPostWarning(postWith(open)), '')
  assert.equal(hiddenPostWarning(postWith({ ...open, discipline: '  ' })), '')
  // Marks are not checked for now
  assert.equal(hiddenPostWarning(postWith(withMarks)), '')
})

test('warns when every qualification needs a subject', () => {
  assert.equal(hiddenPostWarning(postWith(withSubject)), HIDDEN)
  assert.equal(hiddenPostWarning(postWith(withSubject, withSubject)), HIDDEN)
})

test('does not say the post is hidden when some students can still see it', () => {
  const warning = hiddenPostWarning(postWith(withMarks, withSubject))
  assert.notEqual(warning, '')
  assert.notEqual(warning, HIDDEN)
})
