'use client'
import React, { useState } from 'react'
import JsonBranch from './JsonBranch'
import JsonLeaf from './JsonLeaf'
import { getChildPath, getEntries } from './jsonUtils'

const DEFAULT_VISIBLE_CHILDREN = 100

const JsonNode = ({
  data,
  path = '',
  label = 'root',
  parentIsArray = false,
  onCopy,
  matchPaths = new Set(),
  hasSearch = false,
  renderChildrenOnly = false,
  visibleChildren = DEFAULT_VISIBLE_CHILDREN,
}) => {
  const [showAll, setShowAll] = useState(false)

  if (data === null || typeof data !== 'object') {
    return (
      <JsonLeaf
        label={label}
        parentIsArray={parentIsArray}
        path={path}
        value={data}
        onCopy={onCopy}
        isMatched={matchPaths.has(path)}
      />
    )
  }

  if (!renderChildrenOnly) {
    return (
      <JsonBranch
        data={data}
        label={label}
        parentIsArray={parentIsArray}
        path={path}
        onCopy={onCopy}
        matchPaths={matchPaths}
        hasSearch={hasSearch}
      />
    )
  }

  const entries = getEntries(data)
  const visibleEntries = entries
    .filter(([key]) => {
      if (!hasSearch) return true

      const currentPath = getChildPath({
        parentPath: path,
        key,
        parentIsArray: Array.isArray(data),
      })

      return matchPaths.has(currentPath)
    })
    .slice(0, showAll || hasSearch ? undefined : visibleChildren)

  return (
    <div className="space-y-3">
      {visibleEntries.map(([key, value]) => {
        const currentPath = getChildPath({
          parentPath: path,
          key,
          parentIsArray: Array.isArray(data),
        })

        return (
          <JsonNode
            key={currentPath}
            data={value}
            path={currentPath}
            label={key}
            parentIsArray={Array.isArray(data)}
            onCopy={onCopy}
            matchPaths={matchPaths}
            hasSearch={hasSearch}
            visibleChildren={visibleChildren}
          />
        )
      })}
      {!hasSearch && entries.length > visibleChildren && !showAll && (
        <button
          type="button"
          className="w-full rounded-lg border border-dashed border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-600 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800"
          onClick={() => setShowAll(true)}
        >
          Show {entries.length - visibleChildren} more items
        </button>
      )}
    </div>
  )
}

export default JsonNode
