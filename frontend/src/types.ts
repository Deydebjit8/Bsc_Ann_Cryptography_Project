export interface NodeEntry {
  value: number
  index: number
}

export type Nodes = Record<
  'node1' | 'node2' | 'node3' | 'node4' | 'node5' | 'node6' | 'node7' | 'node8',
  NodeEntry[]
>

export interface EncryptResponse {
  key_hex: string
  key_chars: string
  intermediate_ciphertext: string
  final_ciphertext: string
  token: string
  nodes: Nodes
}

export interface DecryptResponse {
  plaintext: string
}

export interface ApiError {
  detail: string
}

export interface HistoryItem {
  id: number
  operation: 'encrypt' | 'decrypt'
  plaintext: string | null
  key_hex: string | null
  token: string | null
  success: boolean
  error_message: string | null
  created_at: string
}
