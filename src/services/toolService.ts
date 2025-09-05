import { Tool, Field, DataHandoffConfig } from '../types'

class ToolService {
  private readonly STORAGE_KEY = 'voice_agent_tools'

  // Get all tools
  getTools(): Tool[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY)
      const tools = stored ? JSON.parse(stored) : []
      return tools.map((tool: any) => ({
        ...tool,
        createdAt: new Date(tool.createdAt),
        updatedAt: new Date(tool.updatedAt)
      }))
    } catch {
      return []
    }
  }

  // Get tool by ID
  getTool(id: string): Tool | null {
    const tools = this.getTools()
    return tools.find(tool => tool.id === id) || null
  }

  // Create new tool
  createTool(toolData: Omit<Tool, 'id' | 'createdAt' | 'updatedAt'>): Tool {
    const tools = this.getTools()
    const newTool: Tool = {
      ...toolData,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    tools.push(newTool)
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(tools))
    return newTool
  }

  // Update existing tool
  updateTool(id: string, updates: Partial<Tool>): Tool | null {
    const tools = this.getTools()
    const index = tools.findIndex(tool => tool.id === id)
    
    if (index === -1) return null
    
    tools[index] = {
      ...tools[index],
      ...updates,
      updatedAt: new Date()
    }
    
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(tools))
    return tools[index]
  }

  // Delete tool
  deleteTool(id: string): boolean {
    const tools = this.getTools()
    const filteredTools = tools.filter(tool => tool.id !== id)
    
    if (filteredTools.length === tools.length) return false
    
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredTools))
    return true
  }

  // Generate unique ID
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  // Get sample tools for demo
  getSampleTools(): Tool[] {
    return [
      {
        id: 'patient-registration',
        name: 'Patient Registration',
        description: 'Collect patient information for new registrations',
        initialPrompt: 'Hello! I\'m here to help you register as a new patient. Let\'s start by getting some basic information.',
        conclusionPrompt: 'Thank you for providing your information. Your registration is now complete. You should receive a confirmation email shortly.',
        fields: [
          {
            id: 'firstName',
            name: 'firstName',
            label: 'First Name',
            type: 'text',
            required: true,
            instructionalPrompt: 'What is your first name?',
            placeholder: 'Enter your first name'
          },
          {
            id: 'lastName',
            name: 'lastName',
            label: 'Last Name',
            type: 'text',
            required: true,
            instructionalPrompt: 'What is your last name?',
            placeholder: 'Enter your last name'
          },
          {
            id: 'email',
            name: 'email',
            label: 'Email Address',
            type: 'email',
            required: true,
            instructionalPrompt: 'What is your email address?',
            placeholder: 'Enter your email address'
          },
          {
            id: 'phone',
            name: 'phone',
            label: 'Phone Number',
            type: 'phone',
            required: true,
            instructionalPrompt: 'What is your phone number?',
            placeholder: 'Enter your phone number'
          },
          {
            id: 'dateOfBirth',
            name: 'dateOfBirth',
            label: 'Date of Birth',
            type: 'date',
            required: true,
            instructionalPrompt: 'What is your date of birth?',
            placeholder: 'MM/DD/YYYY'
          }
        ],
        dataHandoff: {
          type: 'api',
          api: {
            endpoint: 'https://api.healthcare.com/patients',
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer YOUR_API_KEY'
            },
            payloadStructure: {
              firstName: '{{firstName}}',
              lastName: '{{lastName}}',
              email: '{{email}}',
              phone: '{{phone}}',
              dateOfBirth: '{{dateOfBirth}}'
            }
          }
        },
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date('2024-01-15')
      },
      {
        id: 'claim-intake',
        name: 'Insurance Claim Intake',
        description: 'Collect information for insurance claim processing',
        initialPrompt: 'I\'m here to help you file an insurance claim. Let me gather the necessary information.',
        conclusionPrompt: 'Thank you for providing all the claim information. Your claim has been submitted and you should receive a claim number shortly.',
        fields: [
          {
            id: 'patientId',
            name: 'patientId',
            label: 'Patient ID',
            type: 'text',
            required: true,
            instructionalPrompt: 'What is your patient ID number?',
            placeholder: 'Enter your patient ID'
          },
          {
            id: 'insuranceProvider',
            name: 'insuranceProvider',
            label: 'Insurance Provider',
            type: 'text',
            required: true,
            instructionalPrompt: 'What is your insurance provider?',
            placeholder: 'Enter insurance provider name'
          },
          {
            id: 'policyNumber',
            name: 'policyNumber',
            label: 'Policy Number',
            type: 'text',
            required: true,
            instructionalPrompt: 'What is your policy number?',
            placeholder: 'Enter policy number'
          },
          {
            id: 'serviceDate',
            name: 'serviceDate',
            label: 'Service Date',
            type: 'date',
            required: true,
            instructionalPrompt: 'What was the date of service?',
            placeholder: 'MM/DD/YYYY'
          },
          {
            id: 'diagnosis',
            name: 'diagnosis',
            label: 'Diagnosis Code',
            type: 'text',
            required: true,
            instructionalPrompt: 'What is the diagnosis code?',
            placeholder: 'Enter diagnosis code'
          }
        ],
        dataHandoff: {
          type: 'database',
          database: {
            hostname: 'localhost',
            port: 5432,
            database: 'healthcare_db',
            username: 'admin',
            password: 'password',
            table: 'insurance_claims',
            fieldMapping: {
              patient_id: '{{patientId}}',
              insurance_provider: '{{insuranceProvider}}',
              policy_number: '{{policyNumber}}',
              service_date: '{{serviceDate}}',
              diagnosis_code: '{{diagnosis}}'
            }
          }
        },
        createdAt: new Date('2024-01-10'),
        updatedAt: new Date('2024-01-10')
      }
    ]
  }
}

export const toolService = new ToolService()
