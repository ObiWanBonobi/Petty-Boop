import type { Account } from '../lib/parseAccounts.ts'

type Props = {
  title: string
  description: string
  emptyText: string
  side: 'followers' | 'following'
  accounts: Account[]
}

export function ResultList({
  title,
  description,
  emptyText,
  side,
  accounts,
}: Props) {
  return (
    <section className={`result result--${side}`}>
      <header className="result__header">
        <h2>{title}</h2>
        <span className="result__count">{accounts.length}</span>
        <p>{description}</p>
      </header>
      {accounts.length === 0 ? (
        <p className="result__empty">{emptyText}</p>
      ) : (
        <ul>
          {accounts.map(({ name, url }) => (
            <li key={name}>
              {url ? (
                <a href={url} target="_blank" rel="noreferrer">
                  {name}
                </a>
              ) : (
                <span>{name}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
