import assert from 'node:assert/strict'
import test from 'node:test'
import { looksLikePdf, parseBooks, titleOf } from '../src/lib/books.ts'

const book = { id: 'a-1', title: 'Plan', size: 10, pages: 3, lastPage: 2, cover: '' }

test('keeps sound entries and drops the rest', () => {
  const bad = [{ ...book, id: '../x' }, { ...book, lastPage: 4 }, { ...book, pages: 0 }, null, 'x']
  assert.deepEqual(parseBooks(JSON.stringify([book, ...bad])), [book])
  assert.deepEqual(parseBooks('{'), [])
  assert.deepEqual(parseBooks(null), [])
})

test('makes a title from the file name', () => {
  assert.equal(titleOf('Upper_Lower  Program.PDF'), 'Upper Lower Program')
  assert.equal(titleOf('.pdf'), 'Untitled PDF')
})

test('recognises a PDF by its content', async () => {
  assert.equal(await looksLikePdf(new Blob(['%PDF-1.7 ...'])), true)
  assert.equal(await looksLikePdf(new Blob(['<html>'])), false)
})
