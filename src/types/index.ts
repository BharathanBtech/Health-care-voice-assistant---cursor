export interface User {
  id: string
  email: string
  name: string
  organization?: string
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
}

export interface Provider {
  id: string
  name: string
  type: 'stt' | 'llm' | 'tts'
  config: Record<string, any>
  credentials: Record<string, string>
}

export interface FieldValidation {
  type: 'regex' | 'length' | 'format' | 'custom'
  value: string
  message: string
}

export interface Field {
  id: string
  name: string
  label: string
  type: 'text' | 'email' | 'phone' | 'ssn' | 'date' | 'number'
  required: boolean
  clientValidation?: FieldValidation
  serverValidation?: {
    endpoint: string
    method: 'GET' | 'POST'
    headers?: Record<string, string>
  }
  instructionalPrompt: string
  placeholder?: string
}

export interface Tool {
  id: string
  name: string
  description: string
  initialPrompt: string
  conclusionPrompt: string
  intermediatePrompts?: string[]
  fields: Field[]
  dataHandoff: DataHandoffConfig
  createdAt: Date
  updatedAt: Date
}

export interface DataHandoffConfig {
  type: 'api' | 'database'
  api?: {
    endpoint: string
    method: 'GET' | 'POST' | 'PUT' | 'PATCH'
    headers: Record<string, string>
    payloadStructure: Record<string, any>
  }
  database?: {
    hostname: string
    port: number
    database: string
    username: string
    password: string
    table: string
    fieldMapping: Record<string, string>
  }
}

export interface VoiceSession {
  id: string
  toolId: string
  transcript: string
  fieldValues: Record<string, any>
  isComplete: boolean
  summary?: string
  createdAt: Date
  completedAt?: Date
}

export interface STTProvider {
  id: string
  name: string
  config: {
    apiKey?: string
    region?: string
    language?: string
    model?: string
  }
}

export interface LLMProvider {
  id: string
  name: string
  config: {
    apiKey?: string
    model?: string
    temperature?: number
    maxTokens?: number
  }
}

export interface TTSProvider {
  id: string
  name: string
  config: {
    apiKey?: string
    region?: string
    voice?: string
    language?: string
  }
}
