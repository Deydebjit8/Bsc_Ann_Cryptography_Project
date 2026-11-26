import { useState } from 'react'
import { ApiRequestError, api } from '../api/client'
import type { EncryptResponse } from '../types'
import { NodeTable } from './NodeTable'

async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    // clipboard API can be unavailable (insecure context, permissions); fail silently
  }
}

export function EncryptPanel({ onLogged }: { onLogged: () => void }) {
  const [plaintext, setPlaintext] = useState('')
  const [result, setResult] = useState<EncryptResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [showNodes, setShowNodes] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setResult(null)
    if (!plaintext) {
      setError('Please enter plaintext.')
      return
    }
    setLoading(true)
    try {
      const res = await api.encrypt(plaintext)
      setResult(res)
      onLogged()
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : 'Unexpected error.')
    } finally {
      setLoading(false)
    }
  }

  function copy(label: string, value: string) {
    void copyToClipboard(value)
    setCopied(label)
    setTimeout(() => setCopied((c) => (c === label ? null : c)), 1500)
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-3">
        <label htmlFor="plaintext" className="block text-sm font-medium text-slate-700">
          Plaintext
        </label>
        <textarea
          id="plaintext"
          value={plaintext}
          onChange={(e) => setPlaintext(e.target.value)}
          placeholder="Enter a message, e.g. Namaste India!"
          rows={4}
          className="w-full rounded-lg border border-slate-300 p-3 font-mono text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Encrypting…' : 'Encrypt'}
        </button>
      </form>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {result && (
        <div className="space-y-4 rounded-lg border border-emerald-200 bg-emerald-50/40 p-4">
          <p className="text-sm font-medium text-emerald-700">Encryption completed.</p>

          <Field
            label="Generated key (hex) — share it separately from the token"
            value={result.key_hex}
            copied={copied === 'key'}
            onCopy={() => copy('key', result.key_hex)}
          />
          <p className="-mt-2 text-xs text-slate-500">
            Key characters: <span className="font-mono">{result.key_chars}</span>
          </p>

          <Field
            label="Intermediate ciphertext (plaintext XOR key)"
            value={result.intermediate_ciphertext}
          />
          <Field
            label="Final ciphertext (Node 7 + Node 8)"
            value={result.final_ciphertext}
          />
          <Field
            label="Portable ciphertext token (values + indices, no key)"
            value={result.token}
            copied={copied === 'token'}
            onCopy={() => copy('token', result.token)}
            wrap
          />

          <button
            type="button"
            onClick={() => setShowNodes((v) => !v)}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
          >
            {showNodes ? 'Hide the eight nodes' : 'Show the eight nodes'}
          </button>
          {showNodes && <NodeTable nodes={result.nodes} />}
        </div>
      )}
    </div>
  )
}

function Field({
  label,
  value,
  copied,
  onCopy,
  wrap = false,
}: {
  label: string
  value: string
  copied?: boolean
  onCopy?: () => void
  wrap?: boolean
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
          {label}
        </span>
        {onCopy && (
          <button
            type="button"
            onClick={onCopy}
            className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
        )}
      </div>
      <code
        className={`block rounded-md bg-slate-900 px-3 py-2 text-xs text-emerald-300 ${
          wrap ? 'break-all' : 'overflow-x-auto whitespace-pre'
        }`}
      >
        {value}
      </code>
    </div>
  )
}
