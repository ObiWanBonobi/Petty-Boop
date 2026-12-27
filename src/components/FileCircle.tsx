import { useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'

export type LoadedList = {
  fileNames: string[]
  count: number
  skipped: number
}

type Props = {
  title: string
  hint: string
  side: 'followers' | 'following'
  loaded: LoadedList | null
  error: string | null
  onFiles: (files: File[]) => void
}

/** A round drop zone. Tapping or clicking anywhere on it opens the file picker. */
export function FileCircle({ title, hint, side, loaded, error, onFiles }: Props) {
  const [isDragging, setIsDragging] = useState(false)

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])]
    // Clear the input, so choosing the same file again still triggers a change.
    event.target.value = ''
    if (files.length > 0) onFiles(files)
  }

  function handleDragOver(event: DragEvent) {
    // Without this, the browser doesn't allow dropping here.
    event.preventDefault()
    setIsDragging(true)
  }

  function handleDrop(event: DragEvent) {
    // Without this, the browser would open the file instead.
    event.preventDefault()
    setIsDragging(false)
    const files = [...event.dataTransfer.files]
    if (files.length > 0) onFiles(files)
  }

  return (
    <label
      className={`circle circle--${side}`}
      data-dragging={isDragging}
      onDragOver={handleDragOver}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <input
        className="visually-hidden"
        type="file"
        accept=".json,application/json,text/plain"
        multiple
        onChange={handleChange}
      />
      <span className="circle__content">
        <span className="circle__title">{title}</span>
        {loaded ? (
          <>
            <span className="circle__count">{loaded.count}</span>
            <span className="circle__file">
              {loaded.fileNames.length === 1
                ? loaded.fileNames[0]
                : `${loaded.fileNames.length} files`}
            </span>
            {loaded.skipped > 0 && (
              <span className="circle__hint">
                {loaded.skipped} without a name left out
              </span>
            )}
          </>
        ) : (
          <span className="circle__hint">{hint}</span>
        )}
        <span className="circle__action">
          {loaded ? 'Replace file' : 'Choose file'}
        </span>
        {!loaded && <span className="circle__drop">or drop it here</span>}
        <span className="circle__error" role="alert">
          {error}
        </span>
      </span>
    </label>
  )
}
