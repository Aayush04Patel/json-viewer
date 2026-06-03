'use client'

import React from 'react'
import CopyPathButton from './CopyPathButton'
import { formatValue, getNodeLabel } from './jsonUtils'

const JsonLeaf = ({ label, parentIsArray, path, value, onCopy, isMatched = false }) => (
  <div
    className={`flex flex-wrap items-center justify-between gap-4 rounded-lg border px-4 py-3 ${
      isMatched
        ? 'border-sky-300 bg-sky-50'
        : 'border-slate-200 bg-white'
    }`}
  >
    <div className="min-w-0">
      <div className="break-words text-sm font-medium text-slate-800">
        {getNodeLabel({ keyName: label, parentIsArray })}
      </div>
      <div className="mt-1 break-words font-mono text-sm text-slate-600">{formatValue(value)}</div>
    </div>
    <CopyPathButton path={path} onCopy={onCopy} />
  </div>
)

export default JsonLeaf
