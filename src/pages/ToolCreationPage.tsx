import * as React from 'react'
import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { 
  ArrowLeft, 
  Save, 
  Plus, 
  Trash2, 
  Eye,
  EyeOff,
  Settings,
  Database,
  Brain
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toolService } from '../services/toolService'
import { Field, DataHandoffConfig } from '../types'
import { Navbar } from '../components/layout/Navbar'

const fieldSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Field name is required'),
  label: z.string().min(1, 'Field label is required'),
  type: z.enum(['text', 'email', 'phone', 'ssn', 'date', 'number']),
  required: z.boolean(),
  instructionalPrompt: z.string().min(1, 'Instructional prompt is required'),
  placeholder: z.string().optional(),
  clientValidation: z.object({
    type: z.enum(['regex', 'length', 'format', 'custom']),
    value: z.string(),
    message: z.string()
  }).optional(),
  serverValidation: z.object({
    endpoint: z.string(),
    method: z.enum(['GET', 'POST']),
    headers: z.record(z.string()).optional()
  }).optional()
})

const toolSchema = z.object({
  name: z.string().min(1, 'Tool name is required'),
  description: z.string().min(1, 'Description is required'),
  initialPrompt: z.string().min(1, 'Initial prompt is required'),
  conclusionPrompt: z.string().min(1, 'Conclusion prompt is required'),
  intermediatePrompts: z.array(z.string()).optional(),
  fields: z.array(fieldSchema).min(1, 'At least one field is required'),
  dataHandoff: z.object({
    type: z.enum(['api', 'database']),
    api: z.object({
      endpoint: z.string().url('Must be a valid URL'),
      method: z.enum(['GET', 'POST', 'PUT', 'PATCH']),
      headers: z.record(z.string()),
      payloadStructure: z.record(z.string())
    }).optional(),
    database: z.object({
      hostname: z.string(),
      port: z.number(),
      database: z.string(),
      username: z.string(),
      password: z.string(),
      table: z.string(),
      fieldMapping: z.record(z.string())
    }).optional()
  })
})

type ToolForm = z.infer<typeof toolSchema>

export const ToolCreationPage: React.FC = () => {
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState(1)
  const [showPassword, setShowPassword] = useState(false)

  const { register, control, handleSubmit, watch, formState: { errors } } = useForm<ToolForm>({
    resolver: zodResolver(toolSchema),
    defaultValues: {
      fields: [
        {
          id: '1',
          name: 'firstName',
          label: 'First Name',
          type: 'text',
          required: true,
          instructionalPrompt: 'What is your first name?',
          placeholder: 'Enter your first name'
        }
      ],
      dataHandoff: {
        type: 'api',
        api: {
          endpoint: '',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          payloadStructure: {}
        }
      }
    }
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'fields'
  })

  const handoffType = watch('dataHandoff.type')

  const onSubmit = async (data: ToolForm) => {
    try {
      const newTool = toolService.createTool(data)
      toast.success('Tool created successfully!')
      navigate('/dashboard')
    } catch (error) {
      toast.error('Failed to create tool')
    }
  }

  const addField = () => {
    const newField: Field = {
      id: Date.now().toString(),
      name: '',
      label: '',
      type: 'text',
      required: false,
      instructionalPrompt: '',
      placeholder: ''
    }
    append(newField)
  }

  const removeField = (index: number) => {
    if (fields.length > 1) {
      remove(index)
    }
  }

  const fieldTypes = [
    { value: 'text', label: 'Text' },
    { value: 'email', label: 'Email' },
    { value: 'phone', label: 'Phone' },
    { value: 'ssn', label: 'SSN' },
    { value: 'date', label: 'Date' },
    { value: 'number', label: 'Number' }
  ]

  const renderStep1 = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Tool Name *
        </label>
        <input
          {...register('name')}
          type="text"
          className="input w-full"
          placeholder="e.g., Patient Registration"
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description *
        </label>
        <textarea
          {...register('description')}
          rows={3}
          className="input w-full"
          placeholder="Describe what this tool does..."
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Initial Prompt *
        </label>
        <textarea
          {...register('initialPrompt')}
          rows={3}
          className="input w-full"
          placeholder="What should the agent say when starting the conversation?"
        />
        {errors.initialPrompt && (
          <p className="mt-1 text-sm text-red-600">{errors.initialPrompt.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Conclusion Prompt *
        </label>
        <textarea
          {...register('conclusionPrompt')}
          rows={3}
          className="input w-full"
          placeholder="What should the agent say when finishing the conversation?"
        />
        {errors.conclusionPrompt && (
          <p className="mt-1 text-sm text-red-600">{errors.conclusionPrompt.message}</p>
        )}
      </div>
    </div>
  )

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Fields Configuration</h3>
        <button
          type="button"
          onClick={addField}
          className="btn btn-outline flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Field</span>
        </button>
      </div>

      <div className="space-y-4">
        {fields.map((field, index) => (
          <div key={field.id} className="card">
            <div className="card-header">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Field {index + 1}</h4>
                {fields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeField(index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
            <div className="card-content space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Field Name *
                  </label>
                  <input
                    {...register(`fields.${index}.name`)}
                    type="text"
                    className="input w-full"
                    placeholder="e.g., firstName"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Field Label *
                  </label>
                  <input
                    {...register(`fields.${index}.label`)}
                    type="text"
                    className="input w-full"
                    placeholder="e.g., First Name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Field Type *
                  </label>
                  <select
                    {...register(`fields.${index}.type`)}
                    className="input w-full"
                  >
                    {fieldTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center space-x-4">
                  <label className="flex items-center">
                    <input
                      {...register(`fields.${index}.required`)}
                      type="checkbox"
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Required</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Instructional Prompt *
                </label>
                <input
                  {...register(`fields.${index}.instructionalPrompt`)}
                  type="text"
                  className="input w-full"
                  placeholder="What should the agent ask for this field?"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Placeholder (Optional)
                </label>
                <input
                  {...register(`fields.${index}.placeholder`)}
                  type="text"
                  className="input w-full"
                  placeholder="Placeholder text for the field"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  const renderStep3 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">Data Handoff Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <label className="flex items-center p-4 border rounded-lg cursor-pointer">
            <input
              {...register('dataHandoff.type')}
              type="radio"
              value="api"
              className="mr-3"
            />
            <div className="flex items-center space-x-3">
              <Brain className="h-6 w-6 text-blue-600" />
              <div>
                <div className="font-medium">API Integration</div>
                <div className="text-sm text-gray-500">Send data to external API</div>
              </div>
            </div>
          </label>
          <label className="flex items-center p-4 border rounded-lg cursor-pointer">
            <input
              {...register('dataHandoff.type')}
              type="radio"
              value="database"
              className="mr-3"
            />
            <div className="flex items-center space-x-3">
              <Database className="h-6 w-6 text-green-600" />
              <div>
                <div className="font-medium">Database</div>
                <div className="text-sm text-gray-500">Store data in database</div>
              </div>
            </div>
          </label>
        </div>
      </div>

      {handoffType === 'api' && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              API Endpoint *
            </label>
            <input
              {...register('dataHandoff.api.endpoint')}
              type="url"
              className="input w-full"
              placeholder="https://api.example.com/endpoint"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              HTTP Method *
            </label>
            <select {...register('dataHandoff.api.method')} className="input w-full">
              <option value="POST">POST</option>
              <option value="PUT">PUT</option>
              <option value="PATCH">PATCH</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Headers (JSON format)
            </label>
            <textarea
              {...register('dataHandoff.api.headers')}
              rows={3}
              className="input w-full"
              placeholder='{"Content-Type": "application/json", "Authorization": "Bearer token"}'
            />
          </div>
        </div>
      )}

      {handoffType === 'database' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Hostname *
              </label>
              <input
                {...register('dataHandoff.database.hostname')}
                type="text"
                className="input w-full"
                placeholder="localhost"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Port *
              </label>
              <input
                {...register('dataHandoff.database.port', { valueAsNumber: true })}
                type="number"
                className="input w-full"
                placeholder="5432"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Database Name *
            </label>
            <input
              {...register('dataHandoff.database.database')}
              type="text"
              className="input w-full"
              placeholder="healthcare_db"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Username *
              </label>
              <input
                {...register('dataHandoff.database.username')}
                type="text"
                className="input w-full"
                placeholder="admin"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password *
              </label>
              <div className="relative">
                <input
                  {...register('dataHandoff.database.password')}
                  type={showPassword ? 'text' : 'password'}
                  className="input w-full pr-10"
                  placeholder="password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-gray-400" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-400" />
                  )}
                </button>
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Table Name *
            </label>
            <input
              {...register('dataHandoff.database.table')}
              type="text"
              className="input w-full"
              placeholder="patients"
            />
          </div>
        </div>
      )}
    </div>
  )

  const steps = [
    { number: 1, title: 'Basic Information', description: 'Tool name and prompts' },
    { number: 2, title: 'Fields Configuration', description: 'Define data fields' },
    { number: 3, title: 'Data Handoff', description: 'Configure data destination' }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
          <h1 className="text-3xl font-bold text-gray-900">Create New Tool</h1>
          <p className="text-gray-600 mt-2">
            Build a custom voice agent tool for your healthcare workflows
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                  currentStep >= step.number
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {step.number}
                </div>
                <div className="ml-3 hidden sm:block">
                  <div className={`text-sm font-medium ${
                    currentStep >= step.number ? 'text-primary-600' : 'text-gray-600'
                  }`}>
                    {step.title}
                  </div>
                  <div className="text-xs text-gray-500">{step.description}</div>
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-16 h-0.5 mx-4 ${
                    currentStep > step.number ? 'bg-primary-600' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="card">
            <div className="card-content">
              {currentStep === 1 && renderStep1()}
              {currentStep === 2 && renderStep2()}
              {currentStep === 3 && renderStep3()}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex justify-between mt-8">
            <button
              type="button"
              onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
              disabled={currentStep === 1}
              className="btn btn-outline"
            >
              Previous
            </button>
            
            <div className="flex space-x-4">
              {currentStep < 3 ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep(Math.min(3, currentStep + 1))}
                  className="btn btn-primary"
                >
                  Next
                </button>
              ) : (
                <button
                  type="submit"
                  className="btn btn-primary flex items-center space-x-2"
                >
                  <Save className="h-4 w-4" />
                  <span>Create Tool</span>
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
