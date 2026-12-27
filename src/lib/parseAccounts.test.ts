import { describe, expect, it } from 'vitest'
import { parseAccounts } from './parseAccounts.ts'

function parse(json: unknown) {
  return parseAccounts(JSON.stringify(json))
}
function names(json: unknown) {
  return parse(json).accounts.map((account) => account.name)
}

describe('parseAccounts', () => {
  it('reads an Instagram followers file', () => {
    const result = parse([
      {
        title: '',
        media_list_data: [],
        string_list_data: [
          { href: 'https://www.instagram.com/anna', value: 'anna', timestamp: 1 },
        ],
      },
    ])
    expect(result.accounts).toEqual([
      { name: 'anna', url: 'https://www.instagram.com/anna/' },
    ])
  })

  it('reads an Instagram following file with the name in "title"', () => {
    const result = parse({
      relationships_following: [
        {
          title: 'ben',
          string_list_data: [
            { href: 'https://www.instagram.com/_u/ben', timestamp: 1 },
          ],
        },
      ],
    })
    expect(result.kind).toBe('following')
    expect(result.accounts[0].name).toBe('ben')
  })

  it('reads an older following file with the name in "value"', () => {
    expect(
      names({
        relationships_following: [
          { title: '', string_list_data: [{ value: 'cleo' }] },
        ],
      }),
    ).toEqual(['cleo'])
  })

  it('falls back to the profile link when there is no name', () => {
    expect(
      names([
        { string_list_data: [{ href: 'https://www.instagram.com/_u/dan?x=1' }] },
      ]),
    ).toEqual(['dan'])
  })

  it('reads simple lists', () => {
    expect(names(['@anna', ' ben '])).toEqual(['anna', 'ben'])
    expect(names([{ username: 'anna' }, { name: 'ben' }])).toEqual(['anna', 'ben'])
    expect(names({ followers: ['anna'] })).toEqual(['anna'])
  })

  it('accepts an empty list', () => {
    expect(names([])).toEqual([])
  })

  it('counts entries it cannot read', () => {
    expect(parse(['anna', 42, {}]).skipped).toBe(2)
  })

  it('explains what is wrong with a file it cannot use', () => {
    expect(() => parseAccounts('<html>')).toThrow('not a valid JSON file')
    expect(() => parse({ blocked: [] })).toThrow('no followers or following list')
    expect(() => parse([{ id: 1 }])).toThrow('No account names')
  })
})
