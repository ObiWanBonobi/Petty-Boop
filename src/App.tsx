import { useEffect, useRef, useState } from 'react'
import { FileCircle } from './components/FileCircle.tsx'
import { ResultList } from './components/ResultList.tsx'
import { compareAccounts, countUnique } from './lib/compareAccounts.ts'
import type { Comparison } from './lib/compareAccounts.ts'
import { ListFileError } from './lib/parseAccounts.ts'
import type { ListKind } from './lib/parseAccounts.ts'
import { readListFiles } from './lib/readListFiles.ts'
import type { ListFiles } from './lib/readListFiles.ts'

type Slot = { list: ListFiles | null; error: string | null }

const emptySlot: Slot = { list: null, error: null }

function toLoadedList(list: ListFiles | null) {
  return list && { ...list, count: countUnique(list.accounts) }
}

export default function App() {
  const [followers, setFollowers] = useState<Slot>(emptySlot)
  const [following, setFollowing] = useState<Slot>(emptySlot)
  const [comparison, setComparison] = useState<Comparison | null>(null)
  // Phones show one result list at a time. Wide screens show both.
  const [visibleSide, setVisibleSide] = useState<ListKind>('following')
  const resultsRef = useRef<HTMLDivElement>(null)

  // A file dropped just outside a circle would otherwise replace the whole page.
  useEffect(() => {
    const ignore = (event: DragEvent) => event.preventDefault()
    window.addEventListener('dragover', ignore)
    window.addEventListener('drop', ignore)
    return () => {
      window.removeEventListener('dragover', ignore)
      window.removeEventListener('drop', ignore)
    }
  }, [])

  useEffect(() => {
    if (comparison) resultsRef.current?.scrollIntoView({ block: 'start' })
  }, [comparison])

  async function handleFiles(side: ListKind, files: File[]) {
    const setSlot = side === 'followers' ? setFollowers : setFollowing
    setComparison(null) // The old result no longer matches the files.
    try {
      setSlot({ list: await readListFiles(files, side), error: null })
    } catch (error) {
      const message =
        error instanceof ListFileError
          ? error.message
          : 'This file could not be read. Try again.'
      setSlot({ list: null, error: message })
    }
  }

  function handleCompare() {
    if (!followers.list || !following.list) return
    setComparison(
      compareAccounts(followers.list.accounts, following.list.accounts),
    )
  }

  const canCompare = followers.list !== null && following.list !== null

  return (
    <>
      <main>
        <header className="intro">
          <h1>Petty Boop</h1>
          <p>
            Find out who doesn’t follow you back, and who you forgot to follow.
          </p>
        </header>

        <div className="stage">
          <FileCircle
            side="followers"
            title="Followers"
            hint="followers_1.json"
            loaded={toLoadedList(followers.list)}
            error={followers.error}
            onFiles={(files) => handleFiles('followers', files)}
          />
          <button
            className="compare"
            type="button"
            disabled={!canCompare}
            onClick={handleCompare}
          >
            Compare
          </button>
          <FileCircle
            side="following"
            title="Following"
            hint="following.json"
            loaded={toLoadedList(following.list)}
            error={following.error}
            onFiles={(files) => handleFiles('following', files)}
          />
        </div>

        {comparison && (
          <div className="results" ref={resultsRef} data-visible={visibleSide}>
            <div className="switch" role="group" aria-label="Choose a result list">
              <button
                type="button"
                aria-pressed={visibleSide === 'followers'}
                onClick={() => setVisibleSide('followers')}
              >
                You don’t follow ({comparison.onlyFollowers.length})
              </button>
              <button
                type="button"
                aria-pressed={visibleSide === 'following'}
                onClick={() => setVisibleSide('following')}
              >
                Don’t follow you ({comparison.onlyFollowing.length})
              </button>
            </div>
            <ResultList
              side="followers"
              title="You don’t follow them"
              description="They follow you."
              emptyText="You follow everyone who follows you."
              accounts={comparison.onlyFollowers}
            />
            <ResultList
              side="following"
              title="They don’t follow you"
              description="You follow them."
              emptyText="Everyone you follow follows you back."
              accounts={comparison.onlyFollowing}
            />
          </div>
        )}

        <details className="help">
          <summary>Where do I find these files?</summary>
          <ol>
            <li>
              In Instagram’s settings, search for “Download your information”
              and request a copy of your followers and following.
            </li>
            <li>
              Choose <strong>JSON</strong> as the format and{' '}
              <strong>All time</strong> as the date range. With a shorter range,
              older followers are missing from the file and will wrongly show up
              as not following you.
            </li>
            <li>
              Unzip the download. The files are in the folder
              “followers_and_following”. If there are several followers files,
              select them all at once.
            </li>
          </ol>
        </details>
      </main>
      <footer>Your files stay on this device. Nothing is uploaded.</footer>
    </>
  )
}
