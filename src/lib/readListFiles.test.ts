import { expect, it } from 'vitest'
import { readListFiles } from './readListFiles.ts'

const file = (name: string, json: unknown) => new File([JSON.stringify(json)], name)

it('joins several files into one list', async () => {
  const list = await readListFiles(
    [file('followers_1.json', ['anna']), file('followers_2.json', ['ben'])],
    'followers',
  )
  expect(list.accounts.map(({ name }) => name)).toEqual(['anna', 'ben'])
  expect(list.fileNames).toEqual(['followers_1.json', 'followers_2.json'])
})

it('notices when a file is in the wrong place', async () => {
  await expect(
    readListFiles([file('data.json', { relationships_following: [] })], 'followers'),
  ).rejects.toThrow('This is your following list')
  await expect(
    readListFiles([file('followers_1.json', ['anna'])], 'following'),
  ).rejects.toThrow('This is your followers list')
})

it('accepts files with any other name', async () => {
  const list = await readListFiles([file('my-list.json', ['anna'])], 'following')
  expect(list.accounts).toHaveLength(1)
})
