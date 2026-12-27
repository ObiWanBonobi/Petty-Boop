import { ListFileError, parseAccounts } from './parseAccounts.ts'
import type { Account, ListKind } from './parseAccounts.ts'

export type ListFiles = {
  fileNames: string[]
  accounts: Account[]
  skipped: number
}

/** The list a file belongs to according to its name, such as "followers_1.json". */
function kindFromFileName(fileName: string): ListKind | undefined {
  return fileName.match(/^(followers|following)(?![a-z])/i)?.[1].toLowerCase() as
    | ListKind
    | undefined
}

/**
 * Reads the chosen files and joins them into one list. Large Instagram
 * accounts get several followers files: followers_1.json, followers_2.json...
 */
export async function readListFiles(
  files: File[],
  expected: ListKind,
): Promise<ListFiles> {
  const result: ListFiles = { fileNames: [], accounts: [], skipped: 0 }

  for (const file of files) {
    if (/\.zip$/i.test(file.name)) {
      throw new ListFileError('Unzip this file first, then choose the JSON inside.')
    }
    const list = parseAccounts(await file.text())
    const kind = list.kind ?? kindFromFileName(file.name)
    if (kind && kind !== expected) {
      throw new ListFileError(`This is your ${kind} list. Use the other circle.`)
    }
    result.fileNames.push(file.name)
    result.accounts.push(...list.accounts)
    result.skipped += list.skipped
  }
  return result
}
