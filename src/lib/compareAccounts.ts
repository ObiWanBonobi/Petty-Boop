import type { Account } from './parseAccounts.ts'

export type Comparison = {
  /** They follow you, but you don't follow them. */
  onlyFollowers: Account[]
  /** You follow them, but they don't follow you. */
  onlyFollowing: Account[]
}

/** Names are compared without looking at capitals: "Bo" and "bo" match. */
function toKey(account: Account): string {
  return account.name.toLowerCase()
}

/**
 * Indexes a list by name. A Map can look a name up directly instead of
 * searching the whole list each time, and it also removes duplicates.
 */
function indexByName(accounts: Account[]): Map<string, Account> {
  return new Map(accounts.map((account) => [toKey(account), account]))
}

function missingFrom(
  other: Map<string, Account>,
  list: Map<string, Account>,
): Account[] {
  return [...list]
    .filter(([key]) => !other.has(key))
    .map(([, account]) => account)
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function countUnique(accounts: Account[]): number {
  return indexByName(accounts).size
}

export function compareAccounts(
  followers: Account[],
  following: Account[],
): Comparison {
  const followersByName = indexByName(followers)
  const followingByName = indexByName(following)

  return {
    onlyFollowers: missingFrom(followingByName, followersByName),
    onlyFollowing: missingFrom(followersByName, followingByName),
  }
}
