import { useRef, useState } from 'react'
import { DecryptPanel } from './components/DecryptPanel'
import { EncryptPanel } from './components/EncryptPanel'
import { HistoryPanel, type HistoryPanelHandle } from './components/HistoryPanel'

type Tab = 'encrypt' | 'decrypt' | 'history'

const TABS: { id: Tab; label: string }[] = [
  { id: 'encrypt', label: 'Encrypt' },
  { id: 'decrypt', label: 'Decrypt' },
  { id: 'history', label: 'History' },
]

function App() {
  const [tab, setTab] = useState<Tab>('encrypt')
  const historyRef = useRef<HistoryPanelHandle>(null)

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-5">
          <h1 className="text-xl font-semibold text-slate-900">
            🔐 Information Security — ANN Project
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            B.Sc. (Hons) Computer Science project — educational cryptography demonstration
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6">
        <p className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Educational use only. The project algorithm is a custom XOR/rearrangement
          heuristic and is <strong>not</strong> a modern, secure cryptographic system.
        </p>

        <nav className="mb-6 flex gap-1 border-b border-slate-200">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition ${
                tab === t.id
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          {tab === 'encrypt' && (
            <EncryptPanel onLogged={() => historyRef.current?.refresh()} />
          )}
          {tab === 'decrypt' && (
            <DecryptPanel onLogged={() => historyRef.current?.refresh()} />
          )}
          {tab === 'history' && <HistoryPanel ref={historyRef} />}
        </div>
      </main>
    </div>
  )
}

export default App
