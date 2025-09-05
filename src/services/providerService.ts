import { STTProvider, LLMProvider, TTSProvider } from '../types'

class ProviderService {
  private readonly STORAGE_KEY = 'voice_agent_providers'

  // STT Providers
  getSTTProviders(): STTProvider[] {
    return [
      {
        id: 'openai-whisper',
        name: 'OpenAI Whisper',
        config: {
          apiKey: '',
          model: 'whisper-1',
          language: 'en'
        }
      },
      {
        id: 'azure-speech',
        name: 'Azure Speech Services',
        config: {
          apiKey: '',
          region: '',
          language: 'en-US'
        }
      },
      {
        id: 'google-speech',
        name: 'Google Cloud Speech',
        config: {
          apiKey: '',
          language: 'en-US'
        }
      },
      {
        id: 'aws-transcribe',
        name: 'AWS Transcribe',
        config: {
          apiKey: '',
          region: 'us-east-1',
          language: 'en-US'
        }
      }
    ]
  }

  // LLM Providers
  getLLMProviders(): LLMProvider[] {
    return [
      {
        id: 'openai-gpt',
        name: 'OpenAI GPT',
        config: {
          apiKey: '',
          model: 'gpt-4',
          temperature: 0.7,
          maxTokens: 2000
        }
      },
      {
        id: 'azure-openai',
        name: 'Azure OpenAI',
        config: {
          apiKey: '',
          model: 'gpt-4',
          temperature: 0.7,
          maxTokens: 2000
        }
      },
      {
        id: 'google-palm',
        name: 'Google PaLM',
        config: {
          apiKey: '',
          model: 'text-bison-001',
          temperature: 0.7,
          maxTokens: 2000
        }
      },
      {
        id: 'anthropic-claude',
        name: 'Anthropic Claude',
        config: {
          apiKey: '',
          model: 'claude-3-sonnet-20240229',
          temperature: 0.7,
          maxTokens: 2000
        }
      }
    ]
  }

  // TTS Providers
  getTTSProviders(): TTSProvider[] {
    return [
      {
        id: 'openai-tts',
        name: 'OpenAI TTS',
        config: {
          apiKey: '',
          voice: 'alloy',
          language: 'en'
        }
      },
      {
        id: 'azure-tts',
        name: 'Azure Speech Services',
        config: {
          apiKey: '',
          region: '',
          voice: 'en-US-AriaNeural',
          language: 'en-US'
        }
      },
      {
        id: 'google-tts',
        name: 'Google Cloud TTS',
        config: {
          apiKey: '',
          voice: 'en-US-Wavenet-D',
          language: 'en-US'
        }
      },
      {
        id: 'aws-polly',
        name: 'AWS Polly',
        config: {
          apiKey: '',
          region: 'us-east-1',
          voice: 'Joanna',
          language: 'en-US'
        }
      }
    ]
  }

  // Save provider configuration
  saveProviderConfig(type: 'stt' | 'llm' | 'tts', providerId: string, config: any): void {
    const stored = this.getStoredProviders()
    stored[type] = stored[type] || {}
    stored[type][providerId] = config
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(stored))
  }

  // Get stored provider configurations
  getStoredProviders(): Record<string, Record<string, any>> {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY)
      return stored ? JSON.parse(stored) : {}
    } catch {
      return {}
    }
  }

  // Get active provider for a type
  getActiveProvider(type: 'stt' | 'llm' | 'tts'): string | null {
    const stored = this.getStoredProviders()
    return stored[type]?.active || null
  }

  // Set active provider for a type
  setActiveProvider(type: 'stt' | 'llm' | 'tts', providerId: string): void {
    const stored = this.getStoredProviders()
    stored[type] = stored[type] || {}
    stored[type].active = providerId
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(stored))
  }

  // Get provider configuration
  getProviderConfig(type: 'stt' | 'llm' | 'tts', providerId: string): any {
    const stored = this.getStoredProviders()
    return stored[type]?.[providerId] || null
  }

  // Test provider connection
  async testProvider(type: 'stt' | 'llm' | 'tts', providerId: string, config: any): Promise<boolean> {
    try {
      // This would normally make actual API calls to test the provider
      // For demo purposes, we'll simulate a test
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Basic validation
      if (type === 'stt' || type === 'llm' || type === 'tts') {
        return !!(config.apiKey && config.apiKey.length > 10)
      }
      
      return false
    } catch (error) {
      console.error('Provider test failed:', error)
      return false
    }
  }
}

export const providerService = new ProviderService()
