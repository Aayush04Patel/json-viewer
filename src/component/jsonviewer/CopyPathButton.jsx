'use client'

import React from 'react'
import { getDisplayPath } from './jsonUtils'

const CopyPathButton = ({ path, onCopy, compact = false }) => {
  const copyPath = getDisplayPath(path)

  const handleCopy = (event) => {
    event.stopPropagation()

    if (onCopy) {
      onCopy(copyPath)
      return
    }

    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(copyPath)
    }
  }

  return (
    <button
      type="button"
      className={
        compact
          ? 'rounded-md px-2 py-1 text-xs font-semibold text-sky-700 hover:bg-sky-50 hover:text-sky-900'
          : 'rounded-md bg-slate-100 px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-slate-200 hover:text-sky-900'
      }
      onClick={handleCopy}
    >
      Copy path
    </button>
  )
}

export default CopyPathButton
