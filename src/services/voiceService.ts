import { Room, RoomEvent, RemoteParticipant, LocalParticipant, Track } from 'livekit-client'
import { Tool, Field } from '../types'

class VoiceService {
  private room: Room | null = null
  private isConnected = false
  private currentTool: Tool | null = null
  private fieldValues: Record<string, any> = {}
  private completedFields: Set<string> = new Set()
  private onTranscriptUpdate?: (transcript: string) => void
  private onFieldUpdate?: (fieldName: string, value: any) => void
  private onFieldComplete?: (fieldName: string) => void

  async connect(roomUrl: string, token: string): Promise<void> {
    try {
      this.room = new Room()
      
      // Set up event listeners
      this.room.on(RoomEvent.Connected, () => {
        this.isConnected = true
        console.log('Connected to room')
      })

      this.room.on(RoomEvent.Disconnected, () => {
        this.isConnected = false
        console.log('Disconnected from room')
      })

      this.room.on(RoomEvent.TrackSubscribed, (track, publication, participant) => {
        if (track.kind === Track.Kind.Audio) {
          // Handle audio track subscription
          console.log('Audio track subscribed')
        }
      })

      // Connect to the room
      await this.room.connect(roomUrl, token)
    } catch (error) {
      console.error('Failed to connect to room:', error)
      throw error
    }
  }

  async disconnect(): Promise<void> {
    if (this.room) {
      await this.room.disconnect()
      this.room = null
      this.isConnected = false
    }
  }

  async startVoiceSession(tool: Tool): Promise<void> {
    this.currentTool = tool
    this.fieldValues = {}
    this.completedFields.clear()
    
    // Initialize field values
    tool.fields.forEach(field => {
      this.fieldValues[field.name] = ''
    })

    // Start the conversation with initial prompt
    await this.speak(tool.initialPrompt)
  }

  async speak(text: string): Promise<void> {
    if (!this.room || !this.isConnected) {
      console.warn('Not connected to room')
      return
    }

    try {
      // In a real implementation, this would use TTS to convert text to speech
      // and send the audio to the room
      console.log('Speaking:', text)
      
      // Simulate TTS processing
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // For demo purposes, we'll simulate speech recognition
      this.simulateSpeechRecognition(text)
    } catch (error) {
      console.error('Failed to speak:', error)
    }
  }

  private simulateSpeechRecognition(prompt: string): void {
    // Simulate user responses based on the current field being collected
    const currentField = this.getCurrentField()
    if (!currentField) return

    // Simulate different responses based on field type
    let simulatedResponse = ''
    switch (currentField.type) {
      case 'text':
        simulatedResponse = 'John'
        break
      case 'email':
        simulatedResponse = 'john.doe@example.com'
        break
      case 'phone':
        simulatedResponse = '555-123-4567'
        break
      case 'date':
        simulatedResponse = 'January 15th, 1990'
        break
      case 'number':
        simulatedResponse = '12345'
        break
      default:
        simulatedResponse = 'Sample response'
    }

    // Simulate processing delay
    setTimeout(() => {
      this.processTranscript(simulatedResponse)
    }, 2000)
  }

  private getCurrentField(): Field | null {
    if (!this.currentTool) return null
    
    return this.currentTool.fields.find(field => 
      !this.completedFields.has(field.name)
    ) || null
  }

  processTranscript(transcript: string): void {
    if (!this.currentTool) return

    // Update transcript display
    this.onTranscriptUpdate?.(transcript)

    // Try to extract field value from transcript
    const currentField = this.getCurrentField()
    if (currentField) {
      const extractedValue = this.extractFieldValue(transcript, currentField)
      if (extractedValue) {
        this.updateFieldValue(currentField.name, extractedValue)
      }
    }
  }

  private extractFieldValue(transcript: string, field: Field): any {
    // Simple extraction logic - in a real implementation, this would use NLP
    const text = transcript.toLowerCase().trim()
    
    switch (field.type) {
      case 'email':
        const emailMatch = text.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/)
        return emailMatch ? emailMatch[1] : null
      
      case 'phone':
        const phoneMatch = text.match(/(\d{3}[-.]?\d{3}[-.]?\d{4})/)
        return phoneMatch ? phoneMatch[1] : null
      
      case 'date':
        // Simple date parsing
        if (text.includes('january') || text.includes('jan')) return '01/15/1990'
        if (text.includes('february') || text.includes('feb')) return '02/15/1990'
        return null
      
      case 'number':
        const numberMatch = text.match(/(\d+)/)
        return numberMatch ? parseInt(numberMatch[1]) : null
      
      default:
        return text
    }
  }

  private updateFieldValue(fieldName: string, value: any): void {
    this.fieldValues[fieldName] = value
    this.completedFields.add(fieldName)
    
    // Notify listeners
    this.onFieldUpdate?.(fieldName, value)
    this.onFieldComplete?.(fieldName)

    // Check if all fields are completed
    if (this.isAllFieldsCompleted()) {
      this.completeSession()
    } else {
      // Ask for next field
      const nextField = this.getCurrentField()
      if (nextField) {
        this.speak(nextField.instructionalPrompt)
      }
    }
  }

  private isAllFieldsCompleted(): boolean {
    if (!this.currentTool) return false
    return this.currentTool.fields.every(field => 
      this.completedFields.has(field.name)
    )
  }

  private async completeSession(): Promise<void> {
    if (!this.currentTool) return

    // Speak conclusion prompt
    await this.speak(this.currentTool.conclusionPrompt)

    // Submit data
    await this.submitData()
  }

  private async submitData(): Promise<void> {
    if (!this.currentTool) return

    try {
      const { dataHandoff } = this.currentTool

      if (dataHandoff.type === 'api' && dataHandoff.api) {
        await this.submitToAPI(dataHandoff.api)
      } else if (dataHandoff.type === 'database' && dataHandoff.database) {
        await this.submitToDatabase(dataHandoff.database)
      }
    } catch (error) {
      console.error('Failed to submit data:', error)
    }
  }

  private async submitToAPI(apiConfig: any): Promise<void> {
    // Simulate API submission
    console.log('Submitting to API:', apiConfig.endpoint, this.fieldValues)
    await new Promise(resolve => setTimeout(resolve, 1000))
  }

  private async submitToDatabase(dbConfig: any): Promise<void> {
    // Simulate database submission
    console.log('Submitting to database:', dbConfig.table, this.fieldValues)
    await new Promise(resolve => setTimeout(resolve, 1000))
  }

  // Event listeners
  setOnTranscriptUpdate(callback: (transcript: string) => void): void {
    this.onTranscriptUpdate = callback
  }

  setOnFieldUpdate(callback: (fieldName: string, value: any) => void): void {
    this.onFieldUpdate = callback
  }

  setOnFieldComplete(callback: (fieldName: string) => void): void {
    this.onFieldComplete = callback
  }

  // Getters
  getFieldValues(): Record<string, any> {
    return { ...this.fieldValues }
  }

  getCompletedFields(): Set<string> {
    return new Set(this.completedFields)
  }

  isSessionComplete(): boolean {
    return this.currentTool ? this.isAllFieldsCompleted() : false
  }

  getCurrentFieldPublic(): Field | null {
    return this.getCurrentField()
  }
}

export const voiceService = new VoiceService()
