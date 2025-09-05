# Voice Agent Platform - Demo Guide

## Getting Started

1. **Start the Application**
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:3000`

2. **Login**
   - Use demo credentials: `demo@healthcare.com` / `password123`
   - Or create a new account

## Demo Workflow

### Step 1: Configure Providers
1. Navigate to **Provider Configuration** from the dashboard
2. Select providers for STT, LLM, and TTS
3. Enter API keys (demo mode works without real keys)
4. Test connections and save configurations

### Step 2: Explore Sample Tools
The dashboard comes with two pre-configured sample tools:

#### Patient Registration Tool
- **Purpose**: Collect patient information for new registrations
- **Fields**: First Name, Last Name, Email, Phone, Date of Birth
- **Data Handoff**: API integration
- **Use Case**: New patient onboarding

#### Insurance Claim Intake Tool
- **Purpose**: Collect information for insurance claim processing
- **Fields**: Patient ID, Insurance Provider, Policy Number, Service Date, Diagnosis Code
- **Data Handoff**: Database integration
- **Use Case**: Insurance claim processing

### Step 3: Launch a Voice Session
1. Click **Launch** on any tool from the dashboard
2. Click **Start Session** to begin voice interaction
3. Watch the real-time transcription and field collection
4. Observe progress indicators and completion status

### Step 4: Create a Custom Tool
1. Click **Create New Tool** from the dashboard
2. **Step 1**: Enter basic information (name, description, prompts)
3. **Step 2**: Configure data fields with validation rules
4. **Step 3**: Set up data handoff (API or Database)
5. Save and test your new tool

## Key Features to Explore

### 🎤 Voice Interaction
- Real-time transcription display
- Field-by-field data collection
- Progress tracking with visual indicators
- Session completion and summary

### 🛠️ Tool Configuration
- Dynamic field creation with validation
- Multiple field types (text, email, phone, date, etc.)
- Client-side and server-side validation options
- Flexible data handoff configuration

### 📊 Dashboard Analytics
- Tool statistics and progress tracking
- Session summarization toggle
- Quick access to all tools
- Provider configuration status

### 🔧 Provider Management
- Support for multiple STT/LLM/TTS providers
- Dynamic configuration forms
- Connection testing capabilities
- Secure credential storage

## Demo Scenarios

### Scenario 1: Patient Registration
1. Launch the Patient Registration tool
2. Start a voice session
3. Provide sample data:
   - "My name is John Smith"
   - "My email is john.smith@email.com"
   - "My phone number is 555-123-4567"
   - "I was born on January 15th, 1990"
4. Watch fields populate automatically
5. Observe session completion and data submission

### Scenario 2: Insurance Claim
1. Launch the Insurance Claim Intake tool
2. Start a voice session
3. Provide sample data:
   - "My patient ID is 12345"
   - "My insurance provider is Blue Cross"
   - "My policy number is BC123456789"
   - "The service date was March 1st, 2024"
   - "The diagnosis code is Z00.00"
4. Watch the system collect and validate all fields
5. See the database integration in action

### Scenario 3: Custom Tool Creation
1. Create a new "Appointment Scheduling" tool
2. Configure fields:
   - Patient Name (text, required)
   - Preferred Date (date, required)
   - Preferred Time (text, required)
   - Reason for Visit (text, optional)
3. Set up API handoff to appointment system
4. Test the new tool with voice interaction

## Technical Features

### Real-time Processing
- LiveKit integration for voice processing
- Simulated STT/TTS for demo purposes
- Real-time field validation and updates
- Progress tracking and completion status

### Data Validation
- Client-side validation with regex patterns
- Server-side validation via API endpoints
- Field-specific validation rules
- Error handling and retry mechanisms

### Responsive Design
- Mobile-friendly interface
- Accessible navigation and controls
- Clean, modern healthcare-focused UI
- Intuitive user experience

## Next Steps

After exploring the demo:

1. **Configure Real Providers**: Set up actual STT/LLM/TTS providers
2. **Create Custom Tools**: Build tools specific to your healthcare workflows
3. **Integrate APIs**: Connect to your existing healthcare systems
4. **Customize Branding**: Update colors, logos, and messaging
5. **Add Security**: Implement proper authentication and data encryption

## Support

For questions or issues:
- Check the README.md for detailed documentation
- Review the code structure in the src/ directory
- Contact the development team for assistance

Enjoy exploring the Voice Agent Platform! 🎉
