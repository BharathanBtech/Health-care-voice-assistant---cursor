# Voice Agent Platform for Healthcare

A modular voice agent system for healthcare organizations that supports speech-to-text (STT), large language models (LLM), and text-to-speech (TTS). The platform allows dynamic tool creation with real-time voice interaction, validation, and data handoff to APIs or databases.

## Features

### 🔐 Authentication
- Beautiful login screen with branding support
- Secure credential handling
- Logout and back navigation support

### 🎤 STT / LLM / TTS Configuration
- UI dropdowns to select providers (OpenAI, Azure, Google, Amazon)
- Dynamic credential input fields based on selected provider
- Validation and secure storage of API keys

### 📊 Dashboard
- List of created tools
- Ability to select and launch a tool
- Summarization toggle for voice sessions
- Statistics and progress tracking

### 🛠️ Tool Creation Module
- Add unlimited tools via dedicated interface
- Configure fields with validation rules
- Set up initial and conclusion prompts
- Real-time field tracking and validation

### 🔄 Data Handoff Configuration
- Choose between API or Database integration
- API: Configure endpoints, headers, and payload structure
- Database: Set up connection details and field mapping

### 🎙️ Voice Interaction Screen
- Real-time transcription display
- Field tracking and value display
- Progress indicators and completion status
- Error handling and retry prompts

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS
- **Voice**: LiveKit framework
- **Forms**: React Hook Form with Zod validation
- **Routing**: React Router DOM
- **State Management**: React Context API
- **Notifications**: React Hot Toast

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd voicepoc
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:3000`

### Demo Credentials

For testing purposes, you can use:
- Email: `demo@healthcare.com`
- Password: `password123`

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── auth/           # Authentication components
│   ├── layout/         # Layout components (Navbar, etc.)
│   └── ui/             # Basic UI components
├── contexts/           # React contexts for state management
├── pages/              # Main application pages
├── services/           # Business logic and API services
├── types/              # TypeScript type definitions
└── main.tsx           # Application entry point
```

## Key Components

### Authentication System
- Secure login/register with form validation
- Protected routes with authentication checks
- User context management

### Provider Configuration
- Support for multiple STT/LLM/TTS providers
- Dynamic configuration forms
- Connection testing capabilities

### Tool Management
- Create custom voice agent tools
- Configure data fields with validation
- Set up data handoff mechanisms

### Voice Interaction
- LiveKit integration for real-time voice
- Field collection and validation
- Progress tracking and completion status

## Configuration

### Provider Setup

1. Navigate to Provider Configuration
2. Select your preferred providers for STT, LLM, and TTS
3. Enter API keys and configuration details
4. Test connections to ensure proper setup

### Tool Creation

1. Go to Dashboard and click "Create New Tool"
2. Fill in basic information (name, description, prompts)
3. Configure data fields with validation rules
4. Set up data handoff (API or Database)
5. Save and test your tool

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Adding New Providers

To add support for new STT/LLM/TTS providers:

1. Update the provider lists in `src/services/providerService.ts`
2. Add provider-specific configuration options
3. Implement provider-specific logic in `src/services/voiceService.ts`

### Customizing Validation

Field validation can be customized in the tool creation form:
- Client-side validation (regex, length, format)
- Server-side validation (API endpoints)
- Custom validation rules

## Security Considerations

- API keys are stored in localStorage (consider server-side storage for production)
- All user inputs are validated on both client and server side
- Protected routes ensure only authenticated users can access the platform

## Future Enhancements

- Role-based access control
- Advanced analytics and reporting
- Multi-language support
- Integration with more healthcare systems
- Real-time collaboration features
- Advanced AI capabilities

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please contact the development team or create an issue in the repository.
