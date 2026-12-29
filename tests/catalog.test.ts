import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseAmount, unclearAmount } from '../src/lib/catalog.ts'
import type { Unit } from '../src/lib/types.ts'

test('for reps, a comma or point before three digits separates thousands', () => {
  assert.equal(parseAmount('1,000', 'reps'), 1000)
  assert.equal(parseAmount('1.000', 'reps'), 1000)
  assert.equal(parseAmount('10,000', 'reps'), 10000)
  assert.equal(parseAmount(' 2.500 ', 'reps'), 2500)
})

test('a comma or point is a decimal point when it cannot separate thousands', () => {
  assert.equal(parseAmount('2,5', 'km'), 2.5)
  assert.equal(parseAmount('2.5', 'km'), 2.5)
  assert.equal(parseAmount('72,45'), 72.45)
  assert.equal(parseAmount('0,125', 'km'), 0.13)
  assert.equal(parseAmount('.5', 'km'), 0.5)
  assert.equal(parseAmount('12.', 'min'), 12)
  assert.equal(parseAmount('1234', 'km'), 1234)
  assert.equal(parseAmount('2,5', 'reps'), null)
})

test('an unclear number is refused with a message', () => {
  for (const unit of ['km', 'min', undefined] as (Unit | undefined)[]) {
    for (const text of ['1,000', '1.000', '1,234', '72.125']) {
      assert.equal(parseAmount(text, unit), null, `${text} ${unit}`)
      assert.ok(unclearAmount(text, unit), `${text} ${unit}`)
    }
  }
  assert.equal(unclearAmount(' 1,234 ', 'km'), '1,234 can mean two things. Type 1234 or 1.23.')
  for (const text of ['2,5', '0,125', '1234', 'abc', '']) assert.equal(unclearAmount(text, 'km'), null, text)
  assert.equal(unclearAmount('1,000', 'reps'), null)
})

test('anything but digits with one comma or point is refused', () => {
  for (const text of ['1e3', '0x10', '+5', '-5', '1,000,000', '1.000,5', '1 000', '1_000', 'Infinity', '.', '', '0', '100,000']) {
    assert.equal(parseAmount(text, 'reps'), null, text)
    assert.equal(parseAmount(text, 'km'), null, text)
  }
})

test('a stored amount put back into a field reads as the same number', () => {
  for (const n of [1, 15, 1000, 99999]) assert.equal(parseAmount(String(n), 'reps'), n)
  for (const n of [0.01, 2.5, 72.45, 1234, 1234.56]) assert.equal(parseAmount(String(n), 'km'), n)
})
