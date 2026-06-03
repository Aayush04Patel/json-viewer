'use client'
import React, { useDeferredValue, useMemo, useState } from 'react'
import JsonNode from './JsonNode'
import { createSearchResults, getMatchPathSet } from './jsonUtils'

const sampleJson = {
  users: [
    {
      id: 1,
      name: 'Leanne Graham',
      email: 'leanne@example.com',
      address: {
        city: 'Gwenborough',
        zipcode: '92998-3874',
      },
      active: true,
    },
    {
      id: 2,
      name: 'Ervin Howell',
      email: 'ervin@example.com',
      address: {
        city: 'Wisokyburgh',
        zipcode: '90566-7771',
      },
      active: false,
    },
  ],
  meta: {
    source: 'sample',
    total: 2,
  },
}

const stringify = (value) => JSON.stringify(value, null, 2)

const formatBytes = (bytes) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

const truncate = (value, maxLength = 180) => {
  if (value.length <= maxLength) return value
  return `${value.slice(0, maxLength)}...`
}

const outputViews = [
  { id: 'tree', label: 'Tree' },
  { id: 'raw', label: 'Raw' },
  { id: 'node', label: 'Node' },
]

const Panel = ({ title, meta, children, action }) => (
  <section className="flex min-h-0 flex-col rounded-lg border border-slate-200 bg-white shadow-sm">
    <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
      <div>
        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
        {meta && <div className="mt-1 text-xs text-slate-500">{meta}</div>}
      </div>
      {action}
    </div>
    <div className="min-h-0 flex-1 p-4">{children}</div>
  </section>
)

const JsonViewer = () => {
  const [sourceText, setSourceText] = useState(stringify(sampleJson))
  const [data, setData] = useState(sampleJson)
  const [parseError, setParseError] = useState('')
  const [query, setQuery] = useState('')
  const [view, setView] = useState('tree')
  const [message, setMessage] = useState('')

  const deferredQuery = useDeferredValue(query)
  const rawJson = useMemo(() => stringify(data), [data])
  const searchResults = useMemo(() => createSearchResults(data, deferredQuery), [data, deferredQuery])
  const matchPaths = useMemo(() => getMatchPathSet(searchResults), [searchResults])
  const hasSearch = query.trim().length > 0
  const isSearching = query !== deferredQuery

  const handleCopy = async (path) => {
    try {
      await navigator.clipboard.writeText(path)
      setMessage(`Copied path: ${path}`)
    } catch (error) {
      setMessage('Unable to copy path. Please copy manually.')
    }

    window.setTimeout(() => setMessage(''), 2400)
  }

  const handleLoadJson = () => {
    try {
      const parsed = JSON.parse(sourceText)
      setData(parsed)
      setParseError('')
      setMessage('JSON loaded')
    } catch (error) {
      setParseError(error?.message || 'Invalid JSON')
    }
  }

  const handleReset = () => {
    setSourceText(stringify(sampleJson))
    setData(sampleJson)
    setParseError('')
    setQuery('')
    setView('tree')
    setMessage('Sample JSON restored')
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-[1800px] flex-col px-4 py-6">
        <header className="mb-5 flex flex-col justify-between gap-4 rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-sm md:flex-row md:items-center">
          <div>
            <h1 className="text-3xl font-semibold text-slate-950">JSON Viewer</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
              Paste JSON, inspect it as a tree or raw text, search keys and values, and copy any result path.
            </p>
          </div>
          <div className="flex min-h-8 flex-wrap items-center justify-end gap-3">
            <span className="rounded-md bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
              Loaded {formatBytes(rawJson.length)}
            </span>
            {message && (
              <span className="rounded-md bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                {message}
              </span>
            )}
          </div>
        </header>

        <div className="grid flex-1 gap-4 xl:grid-cols-[minmax(360px,1fr)_minmax(300px,420px)_minmax(460px,1.4fr)]">
          <Panel
            title="JSON Input"
            meta={`${formatBytes(sourceText.length)} in editor`}
            action={
                <button
                  type="button"
                  className="rounded-md px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  onClick={handleReset}
                >
                  Reset
                </button>
            }
          >
              <textarea
                id="json-source"
                value={sourceText}
                onChange={(event) => setSourceText(event.target.value)}
                spellCheck={false}
                className="h-[calc(100vh-260px)] min-h-[680px] w-full resize-y rounded-lg border border-slate-800 bg-slate-950 p-4 font-mono text-sm leading-6 text-slate-100 shadow-inner outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              />
              {parseError && <div className="mt-2 text-sm text-red-600">{parseError}</div>}
              <button
                type="button"
                className="mt-3 w-full rounded-md bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
                onClick={handleLoadJson}
              >
                Load JSON
              </button>
          </Panel>

          <Panel
            title="Search"
            meta={
              hasSearch
                ? `${searchResults.length}${searchResults.isLimited ? '+' : ''} matches${isSearching ? '...' : ''}`
                : 'Path, key, value, or type'
            }
            action={
              query ? (
                <button
                  type="button"
                  className="rounded-md px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  onClick={() => setQuery('')}
                >
                  Clear
                </button>
              ) : null
            }
          >
              <label htmlFor="json-search" className="text-sm font-semibold text-slate-800">
                Text search
              </label>
              <input
                id="json-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search path, key, value, or type"
                className="mt-3 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-sky-400 focus:bg-white focus:ring-2 focus:ring-sky-100"
              />
              {searchResults.isVisitLimited && (
                <div className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  Search scanned the first {searchResults.visited.toLocaleString()} nodes. Narrow the query for huge payloads.
                </div>
              )}

              {hasSearch && (
                <div className="mt-4 h-[calc(100vh-330px)] min-h-[520px] space-y-2 overflow-auto pr-1">
                  {searchResults.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
                      No matching paths or values.
                    </div>
                  ) : (
                    searchResults.map((result) => (
                      <button
                        type="button"
                        key={`${result.displayPath}-${result.type}`}
                        className="block w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-left hover:border-sky-300 hover:bg-sky-50"
                        onClick={() => handleCopy(result.displayPath)}
                      >
                        <span className="block break-words font-mono text-xs font-semibold text-sky-800">
                          {result.displayPath}
                        </span>
                        <span className="mt-1 block break-words font-mono text-xs text-slate-600">
                          {truncate(result.preview)}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
              {!hasSearch && (
                <div className="mt-4 rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-500">
                  Type a value, key name, object type, or copied path fragment to filter the loaded JSON.
                </div>
              )}
          </Panel>

          <Panel
            title="Output"
            meta={view === 'node' ? 'Node explorer' : view === 'tree' ? 'Interactive tree' : 'Formatted raw JSON'}
            action={
              <div className="rounded-lg bg-slate-100 p-1">
                {outputViews.map((mode) => (
                  <button
                    type="button"
                    key={mode.id}
                    className={`rounded-md px-3 py-1.5 text-sm font-semibold capitalize ${
                      view === mode.id ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }`}
                    onClick={() => setView(mode.id)}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            }
          >
              {view === 'node' ? (
                <div className="grid h-[calc(100vh-210px)] min-h-[760px] gap-3 2xl:grid-cols-2">
                  <div className="min-h-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                    <div className="border-b border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600">
                      Tree
                    </div>
                    <div className="h-[calc(100%-37px)] overflow-auto p-3">
                      <JsonNode data={data} onCopy={handleCopy} matchPaths={matchPaths} hasSearch={hasSearch} />
                    </div>
                  </div>
                  <div className="min-h-0 overflow-hidden rounded-lg bg-slate-950 shadow-inner">
                    <div className="border-b border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300">
                      Raw
                    </div>
                    <pre className="h-[calc(100%-37px)] overflow-auto p-4 font-mono text-sm leading-6 text-slate-100">
                      {rawJson}
                    </pre>
                  </div>
                </div>
              ) : view === 'raw' ? (
                <pre className="h-[calc(100vh-210px)] min-h-[760px] overflow-auto rounded-lg bg-slate-950 p-4 font-mono text-sm leading-6 text-slate-100 shadow-inner">
                  {rawJson}
                </pre>
              ) : (
                <div className="h-[calc(100vh-210px)] min-h-[760px] overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <JsonNode data={data} onCopy={handleCopy} matchPaths={matchPaths} hasSearch={hasSearch} />
                </div>
              )}
          </Panel>
        </div>
      </div>
    </main>
  )
}

export default JsonViewer
