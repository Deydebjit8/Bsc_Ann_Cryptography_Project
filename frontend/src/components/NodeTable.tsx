import type { Nodes } from '../types'

const LABELS: Record<keyof Nodes, string> = {
  node1: 'Node 1 — alphabetic values',
  node2: 'Node 2 — non-alphabetic values',
  node3: 'Node 3 — Node 1, even positions',
  node4: 'Node 4 — Node 1, odd positions',
  node5: 'Node 5 — Node 2, even positions',
  node6: 'Node 6 — Node 2, odd positions',
  node7: 'Node 7 = Node 3 + Node 6',
  node8: 'Node 8 = Node 4 + Node 5',
}

function renderValues(values: number[]): string {
  return values
    .map((v) => {
      const ch = String.fromCodePoint(v)
      return /^[\x20-\x7e]$/.test(ch) ? ch : `\\x${v.toString(16).padStart(2, '0')}`
    })
    .join('')
}

export function NodeTable({ nodes }: { nodes: Nodes }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-3 py-2 text-left font-medium text-slate-600">Node</th>
            <th className="px-3 py-2 text-left font-medium text-slate-600">Values</th>
            <th className="px-3 py-2 text-left font-medium text-slate-600">
              Original indices
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {(Object.keys(nodes) as (keyof Nodes)[]).map((key) => (
            <tr key={key}>
              <td className="px-3 py-2 text-slate-700">{LABELS[key]}</td>
              <td className="px-3 py-2 font-mono text-slate-900">
                {renderValues(nodes[key].map((n) => n.value)) || '(empty)'}
              </td>
              <td className="px-3 py-2 font-mono text-slate-500">
                {nodes[key].map((n) => n.index).join(', ') || '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
