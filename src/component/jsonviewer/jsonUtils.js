export const getTypeLabel = (value) => {
  if (Array.isArray(value)) return 'array'
  if (value === null) return 'null'
  return typeof value
}

export const formatValue = (value) => {
  if (typeof value === 'string') return `"${value}"`
  if (value === null) return 'null'
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

export const formatPreview = (value) => {
  if (value !== null && typeof value === 'object') {
    const count = getEntryCount(value)
    const type = getTypeLabel(value)
    return `${type}(${count})`
  }

  return formatValue(value)
}

export const getEntries = (data) => {
  if (Array.isArray(data)) {
    return data.map((value, index) => [index, value])
  }

  return Object.entries(data)
}

export const getEntryCount = (data) => {
  if (Array.isArray(data)) return data.length
  return Object.keys(data).length
}

export const getDisplayPath = (path) => path || 'root'

export const getChildPath = ({ parentPath = '', key, parentIsArray }) => {
  if (parentIsArray) return `${parentPath || ''}[${key}]`
  return parentPath ? `${parentPath}.${key}` : String(key)
}

export const getNodeLabel = ({ keyName, parentIsArray }) => {
  if (keyName === undefined || keyName === null || keyName === '') return 'root'
  return parentIsArray ? `[${keyName}]` : String(keyName)
}

const normalize = (value) => String(value).toLowerCase()

export const createSearchResults = (data, query, options = {}) => {
  const maxResults = options.maxResults || 300
  const maxVisited = options.maxVisited || 50000
  const trimmedQuery = query.trim()

  if (!trimmedQuery) {
    return []
  }

  const normalizedQuery = normalize(trimmedQuery)
  const results = []
  let visited = 0
  let resultLimitReached = false
  let visitLimitReached = false

  const visit = (value, path = '', keyName = 'root', ancestors = []) => {
    visited += 1

    if (visited > maxVisited) {
      visitLimitReached = true
      return
    }

    const type = getTypeLabel(value)
    const displayPath = getDisplayPath(path)
    const preview = formatPreview(value)
    const haystack = normalize(`${displayPath} ${keyName} ${type} ${preview}`)

    if (haystack.includes(normalizedQuery)) {
      if (results.length < maxResults) {
        results.push({
          path,
          displayPath,
          keyName,
          type,
          preview,
          ancestors,
        })
      } else {
        resultLimitReached = true
      }
    }

    if (value !== null && typeof value === 'object') {
      const entries = Array.isArray(value) ? value.entries() : Object.entries(value)

      for (const [childKey, childValue] of entries) {
        if (visitLimitReached) break

        const childPath = getChildPath({
          parentPath: path,
          key: childKey,
          parentIsArray: Array.isArray(value),
        })

        visit(childValue, childPath, childKey, [...ancestors, path])
      }
    }
  }

  visit(data)
  results.isLimited = resultLimitReached
  results.isVisitLimited = visitLimitReached
  results.visited = Math.min(visited, maxVisited)

  return results
}

export const getMatchPathSet = (results) => {
  const paths = new Set()

  results.forEach((result) => {
    paths.add(result.path)
    result.ancestors.forEach((ancestor) => paths.add(ancestor))
  })

  return paths
}
