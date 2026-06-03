'use client'

import React, { useMemo, useState } from 'react'
import CopyPathButton from './CopyPathButton'
import JsonNode from './JsonNode'
import { getEntryCount, getNodeLabel, getTypeLabel } from './jsonUtils'

const JsonBranch = ({
  data,
  label,
  parentIsArray,
  path,
  onCopy,
  matchPaths,
  hasSearch,
  visibleChildren,
}) => {
  const itemCount = useMemo(() => getEntryCount(data), [data])
  const type = getTypeLabel(data)
  const isMatched = matchPaths?.has(path)
  const [isOpen, setIsOpen] = useState(path === '')
  const shouldOpen = isOpen || (hasSearch && isMatched)

  return (
    <details
      open={shouldOpen}
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
      className={`rounded-lg border bg-white ${
        isMatched ? 'border-sky-300 shadow-sm shadow-sky-100' : 'border-slate-200'
      }`}
    >
      <summary className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-slate-800">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="break-words">{getNodeLabel({ keyName: label, parentIsArray })}</span>
          <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-500">{type}</span>
          <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-500">
            {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </span>
        </div>
        <CopyPathButton path={path} onCopy={onCopy} compact />
      </summary>

      {shouldOpen && (
        <div className="space-y-3 border-t border-slate-100 px-4 py-3">
          {itemCount === 0 ? (
            <div className="text-sm italic text-slate-500">Empty {type}</div>
          ) : (
            <JsonNode
              data={data}
              path={path}
              onCopy={onCopy}
              matchPaths={matchPaths}
              hasSearch={hasSearch}
              visibleChildren={visibleChildren}
              renderChildrenOnly
            />
          )}
        </div>
      )}
    </details>
  )
}

export default JsonBranch
