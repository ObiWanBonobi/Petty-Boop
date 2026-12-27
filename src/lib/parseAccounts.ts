/** One person from a list. `url` is only set when we know where their profile is. */
export type Account = {
  name: string
  url?: string
}

export type ListKind = 'followers' | 'following'

export type ParsedList = {
  accounts: Account[]
  /** Entries in the file that had no name we could read. */
  skipped: number
  /** Which list the file itself says it is, if it says so. */
  kind?: ListKind
}

/** An error whose message is written for the person using the app. */
export class ListFileError extends Error {}

type JsonObject = Record<string, unknown>

function isObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Turns any value into a clean name, or '' if there is no name in it. */
function cleanName(value: unknown): string {
  return typeof value === 'string' ? value.trim().replace(/^@/, '') : ''
}

/** "https://www.instagram.com/_u/some.name" -> "some.name" */
function nameFromLink(link: unknown): string {
  if (typeof link !== 'string') return ''
  const path = link.replace(/^https?:\/\/[^/]+/, '').replace(/[?#].*$/, '')
  return path.split('/').filter(Boolean).at(-1) ?? ''
}

/**
 * Finds the name in one entry. Everything else (dates, links) is ignored.
 *
 * Instagram stores the name in different places: `string_list_data[0].value`
 * in the followers file, and `title` in newer following files.
 */
function readAccount(entry: unknown): Account | null {
  if (typeof entry === 'string') {
    const name = cleanName(entry)
    return name ? { name } : null
  }
  if (!isObject(entry)) return null

  if (Array.isArray(entry.string_list_data)) {
    const first: unknown = entry.string_list_data[0]
    const data = isObject(first) ? first : {}
    const name =
      cleanName(data.value) || cleanName(entry.title) || nameFromLink(data.href)
    return name
      ? { name, url: `https://www.instagram.com/${encodeURIComponent(name)}/` }
      : null
  }

  const name = cleanName(entry.username) || cleanName(entry.name)
  return name ? { name } : null
}

/** Finds the array of people, which may be wrapped in an object. */
function findEntries(json: unknown): { entries: unknown[]; kind?: ListKind } {
  if (Array.isArray(json)) return { entries: json }

  if (isObject(json)) {
    for (const kind of ['followers', 'following'] as const) {
      const entries = json[`relationships_${kind}`] ?? json[kind]
      if (Array.isArray(entries)) return { entries, kind }
    }
  }
  throw new ListFileError('There is no followers or following list in this file.')
}

/** Reads the text of a JSON file and returns the accounts in it. */
export function parseAccounts(text: string): ParsedList {
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    throw new ListFileError('This is not a valid JSON file.')
  }

  const { entries, kind } = findEntries(json)
  const accounts = entries.map(readAccount).filter((account) => account !== null)

  if (entries.length > 0 && accounts.length === 0) {
    throw new ListFileError('No account names found in this file.')
  }
  return { accounts, skipped: entries.length - accounts.length, kind }
}
