import * as React from 'react'
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { 
  Plus, 
  Play, 
  Settings, 
  Trash2, 
  Edit, 
  Mic,
  Brain,
  Database,
  Calendar,
  Users
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { toolService } from '../services/toolService'
import { Tool } from '../types'
import { Navbar } from '../components/layout/Navbar'

export const DashboardPage: React.FC = () => {
  const { user } = useAuth()
  const [tools, setTools] = useState<Tool[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [summarizationEnabled, setSummarizationEnabled] = useState(false)

  useEffect(() => {
    loadTools()
  }, [])

  const loadTools = async () => {
    try {
      setIsLoading(true)
      const existingTools = toolService.getTools()
      
      // If no tools exist, load sample tools
      if (existingTools.length === 0) {
        const sampleTools = toolService.getSampleTools()
        setTools(sampleTools)
      } else {
        setTools(existingTools)
      }
    } catch (error) {
      toast.error('Failed to load tools')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteTool = (toolId: string) => {
    if (window.confirm('Are you sure you want to delete this tool?')) {
      try {
        toolService.deleteTool(toolId)
        setTools(tools.filter(tool => tool.id !== toolId))
        toast.success('Tool deleted successfully')
      } catch (error) {
        toast.error('Failed to delete tool')
      }
    }
  }

  const getToolIcon = (tool: Tool) => {
    if (tool.name.toLowerCase().includes('patient')) return <Users className="h-6 w-6" />
    if (tool.name.toLowerCase().includes('claim')) return <Database className="h-6 w-6" />
    return <Mic className="h-6 w-6" />
  }

  const getHandoffTypeIcon = (tool: Tool) => {
    return tool.dataHandoff.type === 'api' ? <Brain className="h-4 w-4" /> : <Database className="h-4 w-4" />
  }

  const getHandoffTypeLabel = (tool: Tool) => {
    return tool.dataHandoff.type === 'api' ? 'API' : 'Database'
  }

  const stats = {
    totalTools: tools.length,
    activeSessions: 0, // This would come from a real service
    completedToday: 0, // This would come from a real service
    totalFields: tools.reduce((acc, tool) => acc + tool.fields.length, 0)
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-gray-600 mt-2">
            Manage your voice agent tools and start new sessions
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="card-content">
              <div className="flex items-center">
                <div className="p-2 bg-primary-100 rounded-lg">
                  <Mic className="h-6 w-6 text-primary-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Tools</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalTools}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-content">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Play className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Sessions</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.activeSessions}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-content">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Completed Today</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.completedToday}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-content">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Settings className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Fields</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalFields}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Summarization Toggle */}
        <div className="card mb-8">
          <div className="card-content">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Session Summarization</h3>
                <p className="text-gray-600">Enable AI-powered session summaries for better insights</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={summarizationEnabled}
                  onChange={(e) => setSummarizationEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Tools Section */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Your Tools</h2>
            <Link
              to="/tools/create"
              className="btn btn-primary flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Create New Tool</span>
            </Link>
          </div>

          {tools.length === 0 ? (
            <div className="card">
              <div className="card-content text-center py-12">
                <Mic className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No tools yet</h3>
                <p className="text-gray-600 mb-6">
                  Create your first voice agent tool to get started
                </p>
                <Link
                  to="/tools/create"
                  className="btn btn-primary"
                >
                  Create Your First Tool
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tools.map((tool) => (
                <div key={tool.id} className="card hover:shadow-lg transition-shadow">
                  <div className="card-header">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-primary-100 rounded-lg">
                          {getToolIcon(tool)}
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {tool.name}
                          </h3>
                          <div className="flex items-center space-x-2 mt-1">
                            {getHandoffTypeIcon(tool)}
                            <span className="text-sm text-gray-500">
                              {getHandoffTypeLabel(tool)}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => handleDeleteTool(tool.id)}
                          className="p-1 text-gray-400 hover:text-red-600"
                          title="Delete tool"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="card-content">
                    <p className="text-gray-600 mb-4 line-clamp-2">
                      {tool.description}
                    </p>
                    
                    <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                      <span>{tool.fields.length} fields</span>
                      <span>Updated {tool.updatedAt.toLocaleDateString()}</span>
                    </div>
                    
                    <div className="flex space-x-2">
                      <Link
                        to={`/tools/${tool.id}/voice`}
                        className="btn btn-primary flex-1 flex items-center justify-center space-x-2"
                      >
                        <Play className="h-4 w-4" />
                        <span>Launch</span>
                      </Link>
                      <Link
                        to={`/tools/${tool.id}/edit`}
                        className="btn btn-outline flex items-center justify-center"
                        title="Edit tool"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
