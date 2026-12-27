import { expect, it } from 'vitest'
import { compareAccounts } from './compareAccounts.ts'

const list = (...names: string[]) => names.map((name) => ({ name }))
const names = (accounts: { name: string }[]) => accounts.map(({ name }) => name)

it('finds the people who are in only one of the lists', () => {
  const result = compareAccounts(list('anna', 'ben', 'cleo'), list('ben', 'dan'))
  expect(names(result.onlyFollowers)).toEqual(['anna', 'cleo'])
  expect(names(result.onlyFollowing)).toEqual(['dan'])
})

it('ignores capitals, duplicates and links', () => {
  const result = compareAccounts(
    [{ name: 'Anna', url: 'https://example.com/a' }, ...list('ben', 'ben')],
    list('anna'),
  )
  expect(names(result.onlyFollowers)).toEqual(['ben'])
  expect(result.onlyFollowing).toEqual([])
})

it('sorts the results by name', () => {
  const result = compareAccounts(list('cleo', 'Anna', 'ben'), [])
  expect(names(result.onlyFollowers)).toEqual(['Anna', 'ben', 'cleo'])
})
