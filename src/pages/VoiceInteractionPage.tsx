import * as React from 'react'
import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { 
  ArrowLeft, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX,
  CheckCircle,
  Circle,
  Clock,
  Send,
  RotateCcw
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toolService } from '../services/toolService'
import { voiceService } from '../services/voiceService'
import { Tool, Field } from '../types'
import { Navbar } from '../components/layout/Navbar'

export const VoiceInteractionPage: React.FC = () => {
  const { toolId } = useParams<{ toolId: string }>()
  const navigate = useNavigate()
  const [tool, setTool] = useState<Tool | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isConnected, setIsConnected] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [fieldValues, setFieldValues] = useState<Record<string, any>>({})
  const [completedFields, setCompletedFields] = useState<Set<string>>(new Set())
  const [currentField, setCurrentField] = useState<Field | null>(null)
  const [sessionComplete, setSessionComplete] = useState(false)
  const [sessionSummary, setSessionSummary] = useState('')
  const [showSummary, setShowSummary] = useState(false)
  
  const transcriptRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (toolId) {
      loadTool()
    }
  }, [toolId])

  useEffect(() => {
    // Auto-scroll transcript to bottom
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight
    }
  }, [transcript])

  const loadTool = async () => {
    try {
      setIsLoading(true)
      const loadedTool = toolService.getTool(toolId!)
      if (!loadedTool) {
        toast.error('Tool not found')
        navigate('/dashboard')
        return
      }
      setTool(loadedTool)
      
      // Initialize field values
      const initialValues: Record<string, any> = {}
      loadedTool.fields.forEach(field => {
        initialValues[field.name] = ''
      })
      setFieldValues(initialValues)
      
      // Set up voice service event listeners
      voiceService.setOnTranscriptUpdate(handleTranscriptUpdate)
      voiceService.setOnFieldUpdate(handleFieldUpdate)
      voiceService.setOnFieldComplete(handleFieldComplete)
      
    } catch (error) {
      toast.error('Failed to load tool')
      navigate('/dashboard')
    } finally {
      setIsLoading(false)
    }
  }

  const handleTranscriptUpdate = (newTranscript: string) => {
    setTranscript(prev => prev + '\n' + newTranscript)
  }

  const handleFieldUpdate = (fieldName: string, value: any) => {
    setFieldValues(prev => ({
      ...prev,
      [fieldName]: value
    }))
  }

  const handleFieldComplete = (fieldName: string) => {
    setCompletedFields(prev => new Set([...prev, fieldName]))
    
    // Update current field
    const nextField = tool?.fields.find(field => 
      !completedFields.has(field.name) && field.name !== fieldName
    )
    setCurrentField(nextField || null)
    
    if (!nextField) {
      setSessionComplete(true)
      generateSummary()
    }
  }

  const generateSummary = async () => {
    // Simulate summary generation
    const summary = `Session completed successfully. Collected ${tool?.fields.length} fields: ${tool?.fields.map(f => f.label).join(', ')}.`
    setSessionSummary(summary)
    setShowSummary(true)
  }

  const startSession = async () => {
    if (!tool) return

    try {
      setIsConnected(true)
      setIsListening(true)
      
      // In a real implementation, this would connect to LiveKit room
      // For demo purposes, we'll simulate the connection
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Start voice session
      await voiceService.startVoiceSession(tool)
      
      // Set current field
      setCurrentField(tool.fields[0])
      
      toast.success('Voice session started')
    } catch (error) {
      toast.error('Failed to start voice session')
      setIsConnected(false)
      setIsListening(false)
    }
  }

  const stopSession = async () => {
    try {
      setIsListening(false)
      setIsConnected(false)
      await voiceService.disconnect()
      toast.success('Voice session ended')
    } catch (error) {
      toast.error('Failed to stop voice session')
    }
  }

  const resetSession = () => {
    setTranscript('')
    setFieldValues({})
    setCompletedFields(new Set())
    setCurrentField(null)
    setSessionComplete(false)
    setSessionSummary('')
    setShowSummary(false)
    
    // Reset field values
    if (tool) {
      const initialValues: Record<string, any> = {}
      tool.fields.forEach(field => {
        initialValues[field.name] = ''
      })
      setFieldValues(initialValues)
    }
  }

  const getFieldStatus = (field: Field) => {
    if (completedFields.has(field.name)) {
      return 'completed'
    } else if (currentField?.name === field.name) {
      return 'current'
    } else {
      return 'pending'
    }
  }

  const getFieldStatusIcon = (field: Field) => {
    const status = getFieldStatus(field)
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case 'current':
        return <Clock className="h-5 w-5 text-blue-600 animate-pulse" />
      default:
        return <Circle className="h-5 w-5 text-gray-400" />
    }
  }

  const getFieldStatusColor = (field: Field) => {
    const status = getFieldStatus(field)
    switch (status) {
      case 'completed':
        return 'bg-green-50 border-green-200'
      case 'current':
        return 'bg-blue-50 border-blue-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!tool) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Tool not found</h1>
            <Link to="/dashboard" className="btn btn-primary">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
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
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{tool.name}</h1>
              <p className="text-gray-600 mt-2">{tool.description}</p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={resetSession}
                className="btn btn-outline flex items-center space-x-2"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset</span>
              </button>
              {!isConnected ? (
                <button
                  onClick={startSession}
                  className="btn btn-primary flex items-center space-x-2"
                >
                  <Mic className="h-4 w-4" />
                  <span>Start Session</span>
                </button>
              ) : (
                <button
                  onClick={stopSession}
                  className="btn btn-secondary flex items-center space-x-2"
                >
                  <MicOff className="h-4 w-4" />
                  <span>Stop Session</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Voice Controls and Status */}
          <div className="lg:col-span-1">
            <div className="card mb-6">
              <div className="card-header">
                <h3 className="text-lg font-semibold">Voice Controls</h3>
              </div>
              <div className="card-content">
                <div className="flex items-center justify-center space-x-4 mb-6">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                    isListening ? 'bg-red-500 animate-pulse' : 'bg-gray-200'
                  }`}>
                    {isListening ? (
                      <Mic className="h-8 w-8 text-white" />
                    ) : (
                      <MicOff className="h-8 w-8 text-gray-600" />
                    )}
                  </div>
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                    isSpeaking ? 'bg-blue-500 animate-pulse' : 'bg-gray-200'
                  }`}>
                    {isSpeaking ? (
                      <Volume2 className="h-8 w-8 text-white" />
                    ) : (
                      <VolumeX className="h-8 w-8 text-gray-600" />
                    )}
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="text-sm text-gray-600 mb-2">Status</div>
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    isConnected 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {isConnected ? 'Connected' : 'Disconnected'}
                  </div>
                </div>
              </div>
            </div>

            {/* Fields Progress */}
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-semibold">Fields Progress</h3>
              </div>
              <div className="card-content">
                <div className="space-y-3">
                  {tool.fields.map((field) => (
                    <div
                      key={field.id}
                      className={`p-3 rounded-lg border ${getFieldStatusColor(field)}`}
                    >
                      <div className="flex items-center space-x-3">
                        {getFieldStatusIcon(field)}
                        <div className="flex-1">
                          <div className="font-medium text-sm">{field.label}</div>
                          <div className="text-xs text-gray-500">
                            {fieldValues[field.name] || 'Not collected'}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-4 pt-4 border-t">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Progress</span>
                    <span>{completedFields.size} / {tool.fields.length}</span>
                  </div>
                  <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(completedFields.size / tool.fields.length) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Transcript and Interaction */}
          <div className="lg:col-span-2">
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-semibold">Conversation</h3>
              </div>
              <div className="card-content">
                <div
                  ref={transcriptRef}
                  className="h-96 overflow-y-auto bg-gray-50 rounded-lg p-4 mb-4"
                >
                  {transcript ? (
                    <div className="space-y-2">
                      {transcript.split('\n').map((line, index) => (
                        line.trim() && (
                          <div key={index} className="text-sm text-gray-800">
                            {line}
                          </div>
                        )
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-gray-500 py-8">
                      {isConnected 
                        ? 'Start speaking to begin the conversation...'
                        : 'Click "Start Session" to begin'
                      }
                    </div>
                  )}
                </div>

                {sessionComplete && (
                  <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span className="font-medium text-green-800">Session Complete!</span>
                    </div>
                    <p className="text-sm text-green-700">
                      All fields have been collected successfully.
                    </p>
                    {showSummary && (
                      <div className="mt-3 p-3 bg-white rounded border">
                        <div className="text-sm font-medium text-gray-900 mb-1">Summary:</div>
                        <div className="text-sm text-gray-700">{sessionSummary}</div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
