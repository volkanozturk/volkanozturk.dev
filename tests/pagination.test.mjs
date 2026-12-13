import test from 'node:test'
import assert from 'node:assert/strict'
import { archiveHref, archivePages, filterHref, pageNumbers } from '../lib/pagination.ts'

function posts(count) {
  return Array.from({ length: count }, (_, id) => ({
    id, category: id % 3 === 0 ? 'notes' : 'engineering',
  }))
}

test('archive boundaries include an empty first page but never a trailing empty page', () => {
  for (const [size, lengths] of [[0, [0]], [1, [1]], [10, [10]], [11, [10, 1]], [20, [10, 10]], [23, [10, 10, 3]]]) {
    const pages = archivePages(posts(size)).filter(p => p.category === 'all')
    assert.deepEqual(pages.map(p => p.posts.length), lengths)
    assert.ok(pages.every(p => p.total === lengths.length))
  }
})

test('filter before pagination, preserving loader order without duplicates or omissions', () => {
  const input = posts(47)
  const pages = archivePages(input)
  assert.equal(new Set(pages.map(p => p.href)).size, pages.length)
  for (const category of ['all', 'engineering', 'notes', 'life']) {
    const expected = input.filter(p => category === 'all' || p.category === category)
    const group = pages.filter(p => p.category === category)
    assert.deepEqual(group.flatMap(p => p.posts), expected)
    assert.ok(group.length > 0)
    for (const [index, entry] of group.entries()) {
      assert.equal(entry.page, index + 1)
      assert.equal(entry.total, group.length)
      assert.equal(entry.href, archiveHref(category, index + 1))
      assert.ok(entry.posts.length <= 10)
      if (index) assert.equal(archiveHref(category, entry.page - 1), group[index - 1].href)
      if (entry.page < entry.total) assert.equal(archiveHref(category, entry.page + 1), group[index + 1].href)
    }
  }
})

test('page one has one canonical path and changing or clearing a filter resets the page', () => {
  assert.equal(archiveHref('all', 1), '/blog/')
  assert.equal(archiveHref('all', 3), '/blog/page/3/')
  assert.equal(archiveHref('engineering', 2), '/blog/page/engineering/2/')
  assert.equal(filterHref('engineering', 'notes'), '/blog/page/notes/')
  assert.equal(filterHref('engineering', 'engineering'), '/blog/')
  assert.equal(filterHref('notes', 'all'), '/blog/')
})

test('long archives retain first, current, adjacent and last page links', () => {
  assert.deepEqual(pageNumbers(2, 3), [1, 2, 3])
  assert.deepEqual(pageNumbers(1, 55), [1, 2, 'gap', 55])
  assert.deepEqual(pageNumbers(20, 55), [1, 'gap', 19, 20, 21, 'gap', 55])
  assert.deepEqual(pageNumbers(55, 55), [1, 'gap', 54, 55])
})
