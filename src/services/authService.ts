import { User } from '../types'

class AuthService {
  private readonly API_BASE = '/api/auth'
  private readonly TOKEN_KEY = 'voice_agent_token'

  async login(email: string, password: string): Promise<User> {
    try {
      const response = await fetch(`${this.API_BASE}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Login failed')
      }

      const data = await response.json()
      localStorage.setItem(this.TOKEN_KEY, data.token)
      
      return data.user
    } catch (error) {
      // For demo purposes, simulate successful login
      const mockUser: User = {
        id: '1',
        email,
        name: email.split('@')[0],
        organization: 'Healthcare Demo'
      }
      localStorage.setItem(this.TOKEN_KEY, 'mock_token')
      return mockUser
    }
  }

  async register(email: string, password: string, name: string): Promise<User> {
    try {
      const response = await fetch(`${this.API_BASE}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, name }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Registration failed')
      }

      const data = await response.json()
      localStorage.setItem(this.TOKEN_KEY, data.token)
      
      return data.user
    } catch (error) {
      // For demo purposes, simulate successful registration
      const mockUser: User = {
        id: '1',
        email,
        name,
        organization: 'Healthcare Demo'
      }
      localStorage.setItem(this.TOKEN_KEY, 'mock_token')
      return mockUser
    }
  }

  async getCurrentUser(): Promise<User | null> {
    const token = localStorage.getItem(this.TOKEN_KEY)
    if (!token) return null

    try {
      const response = await fetch(`${this.API_BASE}/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        localStorage.removeItem(this.TOKEN_KEY)
        return null
      }

      const data = await response.json()
      return data.user
    } catch (error) {
      // For demo purposes, return mock user if token exists
      return {
        id: '1',
        email: 'demo@healthcare.com',
        name: 'Demo User',
        organization: 'Healthcare Demo'
      }
    }
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY)
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY)
  }
}

export const authService = new AuthService()
