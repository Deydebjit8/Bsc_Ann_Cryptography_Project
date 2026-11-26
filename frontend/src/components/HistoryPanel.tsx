import { useCallback, useEffect, useImperativeHandle, useState, forwardRef } from 'react'
import { ApiRequestError, api } from '../api/client'
import type { HistoryItem } from '../types'

export interface HistoryPanelHandle {
  refresh: () => void
}

function truncate(value: string | null, max = 40): string {
  if (!value) return '—'
  return value.length > max ? `${value.slice(0, max)}…` : value
}

function formatTime(iso: string): string {
  try {
    return new Date(`${iso}Z`).toLocaleString()
  } catch {
    return iso
  }
}

export const HistoryPanel = forwardRef<HistoryPanelHandle>(function HistoryPanel(_, ref) {
  const [items, setItems] = useState<HistoryItem[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true)
    api
      .history()
      .then(setItems)
      .catch((err) => setError(err instanceof ApiRequestError ? err.message : 'Unexpected error.'))
      .finally(() => setLoading(false))
  }, [])

  useImperativeHandle(ref, () => ({ refresh: load }), [load])

  useEffect(() => {
    load()
  }, [load])

  async function handleClear() {
    if (!window.confirm('Clear all history? This cannot be undone.')) return
    try {
      await api.clearHistory()
      load()
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : 'Unexpected error.')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-slate-700">
          Recent encrypt / decrypt calls, stored in MySQL
        </h2>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={load}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="text-sm font-medium text-red-600 hover:text-red-800"
          >
            Clear
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading…</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-slate-500">No history yet — encrypt or decrypt something.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-3 py-2 text-left font-medium text-slate-600">When</th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">Op</th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">Plaintext</th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">Key (hex)</th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="px-3 py-2 whitespace-nowrap text-slate-500">
                    {formatTime(item.created_at)}
                  </td>
                  <td className="px-3 py-2 capitalize text-slate-700">{item.operation}</td>
                  <td className="px-3 py-2 font-mono text-slate-900">
                    {truncate(item.plaintext)}
                  </td>
                  <td className="px-3 py-2 font-mono text-slate-500">
                    {truncate(item.key_hex, 20)}
                  </td>
                  <td className="px-3 py-2">
                    {item.success ? (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                        OK
                      </span>
                    ) : (
                      <span
                        className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700"
                        title={item.error_message ?? ''}
                      >
                        Failed
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
})
