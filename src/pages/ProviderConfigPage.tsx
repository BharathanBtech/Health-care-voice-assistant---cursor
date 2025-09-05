import * as React from 'react'
import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'
import { ArrowLeft, Save, TestTube, CheckCircle, XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { providerService } from '../services/providerService'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'

interface ProviderConfig {
  apiKey: string
  region?: string
  model?: string
  temperature?: number
  maxTokens?: number
  voice?: string
  language?: string
}

type ProviderType = 'stt' | 'llm' | 'tts'

export const ProviderConfigPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ProviderType>('stt')
  const [selectedProvider, setSelectedProvider] = useState<string>('')
  const [isTesting, setIsTesting] = useState(false)
  const [testResult, setTestResult] = useState<boolean | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<ProviderConfig>()

  const sttProviders = providerService.getSTTProviders()
  const llmProviders = providerService.getLLMProviders()
  const ttsProviders = providerService.getTTSProviders()

  const getCurrentProviders = () => {
    switch (activeTab) {
      case 'stt': return sttProviders
      case 'llm': return llmProviders
      case 'tts': return ttsProviders
      default: return []
    }
  }

  const getProviderTitle = (type: ProviderType) => {
    switch (type) {
      case 'stt': return 'Speech-to-Text'
      case 'llm': return 'Large Language Model'
      case 'tts': return 'Text-to-Speech'
      default: return ''
    }
  }

  const getProviderIcon = (type: ProviderType) => {
    switch (type) {
      case 'stt': return '🎤'
      case 'llm': return '🧠'
      case 'tts': return '🔊'
      default: return ''
    }
  }

  useEffect(() => {
    const activeProvider = providerService.getActiveProvider(activeTab)
    if (activeProvider) {
      setSelectedProvider(activeProvider)
      const config = providerService.getProviderConfig(activeTab, activeProvider)
      if (config) {
        Object.entries(config).forEach(([key, value]) => {
          setValue(key as keyof ProviderConfig, value as string)
        })
      }
    }
  }, [activeTab, setValue])

  const onProviderChange = (providerId: string) => {
    setSelectedProvider(providerId)
    setTestResult(null)
    
    // Load existing configuration
    const config = providerService.getProviderConfig(activeTab, providerId)
    if (config) {
      Object.entries(config).forEach(([key, value]) => {
        setValue(key as keyof ProviderConfig, value as string)
      })
    } else {
      // Reset form for new provider
      const providers = getCurrentProviders() as any[]
      const provider = providers.find((p: any) => p.id === providerId)
      if (provider) {
        Object.entries(provider.config).forEach(([key, value]) => {
          setValue(key as keyof ProviderConfig, value as string)
        })
      }
    }
  }

  const onTestProvider = async () => {
    if (!selectedProvider) return

    setIsTesting(true)
    setTestResult(null)

    try {
      const formData = watch()
      const success = await providerService.testProvider(activeTab, selectedProvider, formData)
      setTestResult(success)
      
      if (success) {
        toast.success('Provider connection successful!')
      } else {
        toast.error('Provider connection failed. Please check your configuration.')
      }
    } catch (error) {
      setTestResult(false)
      toast.error('Failed to test provider connection')
    } finally {
      setIsTesting(false)
    }
  }

  const onSaveProvider = async (data: ProviderConfig) => {
    if (!selectedProvider) return

    setIsSaving(true)
    try {
      providerService.saveProviderConfig(activeTab, selectedProvider, data)
      providerService.setActiveProvider(activeTab, selectedProvider)
      toast.success('Provider configuration saved successfully!')
    } catch (error) {
      toast.error('Failed to save provider configuration')
    } finally {
      setIsSaving(false)
    }
  }

  const renderProviderFields = () => {
    if (!selectedProvider) return null

    const providers = getCurrentProviders() as any[]
    const provider = providers.find((p: any) => p.id === selectedProvider)
    if (!provider) return null

    return (
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            API Key *
          </label>
          <input
            {...register('apiKey', { required: 'API Key is required' })}
            type="password"
            className="input w-full"
            placeholder="Enter your API key"
          />
          {errors.apiKey && (
            <p className="mt-1 text-sm text-red-600">{errors.apiKey.message}</p>
          )}
        </div>

        {provider.config.region && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Region
            </label>
            <input
              {...register('region')}
              type="text"
              className="input w-full"
              placeholder="Enter region (e.g., us-east-1)"
            />
          </div>
        )}

        {provider.config.model && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Model
            </label>
            <select {...register('model')} className="input w-full">
              {activeTab === 'stt' && (
                <>
                  <option value="whisper-1">Whisper-1</option>
                  <option value="whisper-2">Whisper-2</option>
                </>
              )}
              {activeTab === 'llm' && (
                <>
                  <option value="gpt-4">GPT-4</option>
                  <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                  <option value="claude-3-sonnet-20240229">Claude 3 Sonnet</option>
                  <option value="text-bison-001">PaLM Text Bison</option>
                </>
              )}
            </select>
          </div>
        )}

        {provider.config.voice && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Voice
            </label>
            <select {...register('voice')} className="input w-full">
              {activeTab === 'tts' && (
                <>
                  <option value="alloy">Alloy</option>
                  <option value="echo">Echo</option>
                  <option value="fable">Fable</option>
                  <option value="onyx">Onyx</option>
                  <option value="nova">Nova</option>
                  <option value="shimmer">Shimmer</option>
                </>
              )}
            </select>
          </div>
        )}

        {provider.config.language && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Language
            </label>
            <select {...register('language')} className="input w-full">
              <option value="en">English</option>
              <option value="en-US">English (US)</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
            </select>
          </div>
        )}

        {activeTab === 'llm' && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Temperature
              </label>
              <input
                {...register('temperature', { 
                  valueAsNumber: true,
                  min: 0,
                  max: 2
                })}
                type="number"
                min="0"
                max="2"
                step="0.1"
                className="input w-full"
                placeholder="0.7"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Tokens
              </label>
              <input
                {...register('maxTokens', { valueAsNumber: true })}
                type="number"
                min="1"
                max="4000"
                className="input w-full"
                placeholder="2000"
              />
            </div>
          </>
        )}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-4">
            <Link 
              to="/dashboard" 
              className="flex items-center text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Back to Dashboard
            </Link>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Provider Configuration</h1>
          <p className="text-gray-600 mt-2">
            Configure your Speech-to-Text, Large Language Model, and Text-to-Speech providers
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Provider Type Tabs */}
          <div className="lg:col-span-1">
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-semibold">Provider Types</h3>
              </div>
              <div className="card-content space-y-2">
                {(['stt', 'llm', 'tts'] as ProviderType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => setActiveTab(type)}
                    className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                      activeTab === type
                        ? 'bg-primary-50 text-primary-700 border border-primary-200'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-xl">{getProviderIcon(type)}</span>
                      <div>
                        <div className="font-medium">{getProviderTitle(type)}</div>
                        <div className="text-sm text-gray-500">
                          {type === 'stt' && 'Convert speech to text'}
                          {type === 'llm' && 'Generate intelligent responses'}
                          {type === 'tts' && 'Convert text to speech'}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Provider Selection and Configuration */}
          <div className="lg:col-span-3">
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-semibold">
                  {getProviderTitle(activeTab)} Configuration
                </h3>
              </div>
              <div className="card-content">
                <form onSubmit={handleSubmit(onSaveProvider)} className="space-y-6">
                  {/* Provider Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Provider
                    </label>
                    <select
                      value={selectedProvider}
                      onChange={(e) => onProviderChange(e.target.value)}
                      className="input w-full"
                    >
                      <option value="">Choose a provider...</option>
                      {getCurrentProviders().map((provider) => (
                        <option key={provider.id} value={provider.id}>
                          {provider.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Provider-specific fields */}
                  {renderProviderFields()}

                  {/* Test and Save buttons */}
                  {selectedProvider && (
                    <div className="flex space-x-4 pt-6 border-t">
                      <button
                        type="button"
                        onClick={onTestProvider}
                        disabled={isTesting}
                        className="btn btn-outline flex items-center"
                      >
                        {isTesting ? (
                          <LoadingSpinner size="sm" className="mr-2" />
                        ) : (
                          <TestTube className="h-4 w-4 mr-2" />
                        )}
                        Test Connection
                        {testResult === true && <CheckCircle className="h-4 w-4 ml-2 text-green-600" />}
                        {testResult === false && <XCircle className="h-4 w-4 ml-2 text-red-600" />}
                      </button>

                      <button
                        type="submit"
                        disabled={isSaving}
                        className="btn btn-primary flex items-center"
                      >
                        {isSaving ? (
                          <LoadingSpinner size="sm" className="mr-2" />
                        ) : (
                          <Save className="h-4 w-4 mr-2" />
                        )}
                        Save Configuration
                      </button>
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
