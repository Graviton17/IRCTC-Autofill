# IRCTC Autofill Extension - Comprehensive Documentation

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Installation](#installation)
- [User Guide](#user-guide)
- [Development Guide](#development-guide)
- [API Reference](#api-reference)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)

## 🎯 Overview

The IRCTC Autofill Extension is a comprehensive browser extension designed to streamline the train booking process on the Indian Railway Catering and Tourism Corporation (IRCTC) website. Built with modern web technologies and the Plasmo framework, it offers advanced profile management, intelligent form filling, and robust error handling.

### Key Benefits

- **Time Saving**: Reduce booking time from minutes to seconds
- **Error Reduction**: Automated validation prevents common booking mistakes
- **Profile Management**: Store and manage multiple traveler profiles
- **Cross-Device Sync**: Profiles sync across devices (when logged in)
- **Security**: Local data encryption and secure storage
- **Accessibility**: Full keyboard navigation and screen reader support

## ✨ Features

### 🔄 Profile Management

- **Multiple Profiles**: Create unlimited traveler profiles
- **Smart Organization**: Search, filter, and categorize profiles
- **Data Validation**: Real-time validation of all profile data
- **Import/Export**: Backup and restore profiles in JSON format
- **Usage Analytics**: Track profile usage for better organization

### 🚄 Journey Planning

- **Station Auto-complete**: Intelligent station code lookup
- **Date Validation**: Prevents past dates and booking limit violations
- **Class Selection**: Support for all train classes and quotas
- **Return Journey**: Optional return journey planning
- **Fare Estimation**: Estimated fare calculation (when available)

### 👥 Passenger Management

- **Dynamic Forms**: Add/remove passengers dynamically
- **Age-based Validation**: Automatic validation based on passenger age
- **Berth Preferences**: Smart berth preference management
- **Contact Details**: Primary passenger contact information
- **Child/Senior Discounts**: Automatic discount application

### 🤖 Intelligent Autofill

- **Smart Form Detection**: Automatically detects IRCTC forms
- **Progressive Filling**: Fills forms step-by-step with visual feedback
- **Error Recovery**: Automatic retry with fallback strategies
- **Performance Monitoring**: Tracks and optimizes fill performance
- **Visual Feedback**: Real-time progress indicators

### 🛡️ Security & Privacy

- **Local Storage**: All data stored locally on your device
- **Data Encryption**: Sensitive data encrypted using Web Crypto API
- **No Tracking**: No analytics or tracking of user behavior
- **Minimal Permissions**: Only requests necessary browser permissions
- **Data Validation**: Input sanitization and validation

### 🎨 User Experience

- **Modern UI**: Clean, intuitive interface with Tailwind CSS
- **Dark Mode**: Automatic dark mode support
- **Responsive Design**: Works on all screen sizes
- **Keyboard Navigation**: Full keyboard accessibility
- **Error Handling**: Comprehensive error handling with user feedback
- **Loading States**: Clear loading indicators and progress feedback

## 🏗️ Architecture

### Technology Stack

- **Framework**: Plasmo (React-based browser extension framework)
- **Language**: TypeScript for type safety
- **UI Library**: React 18 with hooks
- **Styling**: Tailwind CSS for responsive design
- **Icons**: Lucide React for consistent iconography
- **Storage**: Chrome Storage API with Plasmo Storage wrapper
- **Messaging**: Plasmo Messaging for background-content communication

### Component Architecture

```
src/
├── components/           # Reusable UI components
│   ├── common/          # Shared components (Button, Input, etc.)
│   ├── popup/           # Popup-specific components
│   └── options/         # Options page components
├── contexts/            # React Context providers
├── hooks/               # Custom React hooks
├── utils/               # Utility functions
├── types/               # TypeScript type definitions
├── styles/              # Global styles
├── content/             # Content scripts
├── background/          # Background scripts
└── assets/              # Static assets
```

### State Management

- **React Context**: Shared state between popup and options pages
- **Local State**: Component-specific state with React hooks
- **Persistent Storage**: Chrome Storage API for data persistence
- **Form State**: Specialized form state management

### Communication Flow

```
Popup ←→ Background Script ←→ Content Script ←→ IRCTC Website
   ↕           ↕                     ↕
Options     Storage              Form Detection
 Page        API                 & Autofill
```

## 🚀 Installation

### From Chrome Web Store (Recommended)

1. Visit the Chrome Web Store (link to be added)
2. Click "Add to Chrome"
3. Confirm permissions
4. The extension icon will appear in your toolbar

### From Source (Development)

1. Clone the repository:

   ```bash
   git clone https://github.com/Graviton17/IRCTC-Autofill.git
   cd IRCTC-Autofill
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Build the extension:

   ```bash
   npm run build
   ```

4. Load in Chrome:
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `build/chrome-mv3-prod` folder

### Permissions Required

- **Storage**: Save profiles and settings locally
- **Active Tab**: Access the current IRCTC tab
- **Scripting**: Inject autofill scripts into IRCTC pages
- **Host Permissions**: Access to IRCTC website (\*.irctc.co.in)

## 📖 User Guide

### Getting Started

#### 1. Create Your First Profile

1. Click the extension icon in your toolbar
2. Click "Add New Profile"
3. Fill in your travel details:
   - Profile name (e.g., "My Family Trip")
   - Journey details (from, to, date, class)
   - Passenger information
   - Contact details
4. Save the profile

#### 2. Using Autofill

1. Navigate to the IRCTC website
2. Go to the booking page
3. Click the extension icon
4. Select your profile
5. Click "Start Autofill"
6. Watch as the form fills automatically

#### 3. Managing Profiles

- **Edit**: Click the edit icon next to any profile
- **Delete**: Use the delete button (with confirmation)
- **Duplicate**: Copy existing profiles as templates
- **Export**: Download profiles as JSON backup
- **Import**: Restore profiles from backup

### Advanced Features

#### Profile Organization

- **Search**: Use the search bar to find specific profiles
- **Filters**: Filter by journey class, passenger count, etc.
- **Sorting**: Sort by name, creation date, or usage count
- **Categories**: Group related profiles (work travel, family trips)

#### Settings & Customization

- **Autofill Speed**: Adjust how fast forms are filled
- **Retry Attempts**: Configure retry behavior for failed fills
- **Visual Feedback**: Enable/disable progress indicators
- **Security Settings**: Configure encryption and data validation
- **Backup Settings**: Automatic backup intervals

#### Data Management

- **Backup**: Automatically backup profiles to local files
- **Restore**: Restore from backup files
- **Clean**: Remove unused or duplicate profiles
- **Validate**: Check profile data integrity
- **Export**: Export specific profiles or all data

### Tips & Best Practices

#### Profile Creation

- Use descriptive names (e.g., "Delhi to Mumbai - Business")
- Include return journey details when applicable
- Verify all passenger details before saving
- Test profiles after creation

#### Autofill Usage

- Ensure you're on the correct IRCTC page
- Wait for pages to load completely before autofilling
- Monitor the progress indicator during autofill
- Have backup manual information ready

#### Data Security

- Regularly export your profiles as backup
- Don't share profile files with sensitive information
- Use strong device passwords for additional security
- Regularly clean unused profiles

## 💻 Development Guide

### Project Setup

```bash
# Clone repository
git clone https://github.com/Graviton17/IRCTC-Autofill.git
cd IRCTC-Autofill

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Type checking
npm run type-check
```

### Development Scripts

- `npm run dev`: Start development server with hot reload
- `npm run build`: Build production version
- `npm run build:firefox`: Build for Firefox (Manifest V2)
- `npm run package`: Create distribution package
- `npm test`: Run test suite
- `npm run test:watch`: Run tests in watch mode
- `npm run test:coverage`: Generate coverage report
- `npm run lint`: Check TypeScript types

### Project Structure

#### Components (`/components`)

- **common/**: Reusable UI components

  - `Button.tsx`: Various button styles and states
  - `Input.tsx`: Form input with validation
  - `Card.tsx`: Container component
  - `LoadingSpinner.tsx`: Loading indicators
  - `ErrorBoundary.tsx`: Error handling wrapper
  - `Alert.tsx`: Notification component
  - `Badge.tsx`: Status indicators
  - `Dropdown.tsx`: Select component

- **popup/**: Popup-specific components

  - `EnhancedProfileSelector.tsx`: Profile selection interface
  - `JourneyDetails.tsx`: Journey information display
  - `PassengerForm.tsx`: Passenger input form
  - `ActionButtons.tsx`: Autofill and action controls

- **options/**: Options page components
  - `ProfileManagement.tsx`: Profile CRUD operations
  - `GlobalSettings.tsx`: Extension settings
  - `DataManagement.tsx`: Backup/restore functionality
  - `HelpSection.tsx`: Help and documentation

#### Hooks (`/hooks`)

- `useProfiles.ts`: Profile management logic
- `useSettings.ts`: Settings management
- `useAutofill.ts`: Autofill operations
- `useValidation.ts`: Form validation
- `useUtilities.ts`: Common utility hooks

#### Utils (`/utils`)

- `storage.ts`: Data persistence
- `validation.ts`: Input validation
- `errorHandling.ts`: Error management
- `crypto.ts`: Data encryption
- `helpers.ts`: Common utilities
- `formUtils.ts`: Form manipulation utilities

#### Contexts (`/contexts`)

- `AppContext.tsx`: Global application state
- State management using React Context + useReducer

### Adding New Features

#### 1. Create Component

```tsx
// components/common/NewComponent.tsx
import React from "react"

interface NewComponentProps {
  // Define props
}

const NewComponent: React.FC<NewComponentProps> = ({}) => {
  return <div>{/* Component JSX */}</div>
}

export default NewComponent
```

#### 2. Add to Index

```ts
// components/common/index.ts
export { default as NewComponent } from "./NewComponent"
```

#### 3. Create Tests

```tsx
// tests/components/NewComponent.test.tsx
import { render, screen } from "@testing-library/react"

import NewComponent from "../../components/common/NewComponent"

describe("NewComponent", () => {
  test("renders correctly", () => {
    render(<NewComponent />)
    // Add assertions
  })
})
```

### Code Style Guidelines

#### TypeScript

- Use strict TypeScript configuration
- Define interfaces for all props and data structures
- Use type imports when importing only types
- Prefer `const assertions` for readonly data

#### React

- Use functional components with hooks
- Implement proper error boundaries
- Use React.memo for performance optimization
- Follow hooks rules and dependencies

#### CSS/Styling

- Use Tailwind CSS classes
- Create custom components for repeated patterns
- Maintain responsive design principles
- Follow accessibility guidelines

#### Error Handling

- Use centralized error handling system
- Provide user-friendly error messages
- Implement proper fallback UI
- Log errors appropriately

### Testing Strategy

#### Unit Tests

- Test individual components in isolation
- Mock external dependencies
- Test error conditions and edge cases
- Maintain high code coverage

#### Integration Tests

- Test component interactions
- Test data flow between components
- Test error handling scenarios
- Test user workflows

#### E2E Tests

- Test complete user journeys
- Test autofill functionality
- Test data persistence
- Test error recovery

## 📚 API Reference

### Core Types

#### Profile Interface

```typescript
interface Profile {
  id: string
  name: string
  isDefault: boolean
  createdAt: Date
  updatedAt: Date
  journey: JourneyDetails
  passengers: Passenger[]
  usageCount?: number
}
```

#### JourneyDetails Interface

```typescript
interface JourneyDetails {
  from: Station
  to: Station
  departureDate: string
  returnDate?: string
  journeyClass: TrainClass
  quota: QuotaType
  isReturnJourney: boolean
}
```

#### Passenger Interface

```typescript
interface Passenger {
  id: string
  name: string
  age: number
  gender: Gender
  berth: BerthPreference
  nationality: string
  phoneNumber?: string
  email?: string
  idType?: IdentityType
  idNumber?: string
  isChild: boolean
  isPrimaryPassenger: boolean
}
```

### Hooks API

#### useProfiles()

```typescript
const {
  profiles,
  loading,
  error,
  createProfile,
  updateProfile,
  deleteProfile,
  getProfile,
  exportProfiles,
  importProfiles
} = useProfiles()
```

#### useAutofill()

```typescript
const { autofill, loading, error, progress, canAutofill } = useAutofill()
```

#### useValidation()

```typescript
const {
  validateJourney,
  validatePassenger,
  validateProfile,
  errors,
  warnings,
  isValid,
  clearValidation
} = useValidation()
```

### Storage API

#### Profile Storage

```typescript
// Save profile
await storageManager.saveProfile(profile)

// Get profile
const profile = await storageManager.getProfile(id)

// Get all profiles
const profiles = await storageManager.getAllProfiles()

// Delete profile
await storageManager.deleteProfile(id)
```

#### Settings Storage

```typescript
// Save settings
await storageManager.saveSettings(settings)

// Get settings
const settings = await storageManager.getSettings()
```

### Messaging API

#### Background to Content Script

```typescript
// Send autofill request
const response = await sendToContentScript({
  name: "autofill",
  body: { profile }
})
```

#### Popup to Background

```typescript
// Send message to background
const response = await sendToBackground({
  name: "getActiveTab"
})
```

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage

# Run specific test file
npm test -- useProfiles.test.ts

# Run tests with verbose output
npm test -- --verbose
```

### Test Categories

#### Unit Tests

- Component rendering and props
- Hook functionality and state changes
- Utility function behavior
- Validation logic
- Error handling

#### Integration Tests

- Component interactions
- Data flow between hooks
- Storage operations
- Message passing

#### Manual Testing Checklist

##### Profile Management

- [ ] Create new profile with valid data
- [ ] Edit existing profile
- [ ] Delete profile with confirmation
- [ ] Import/export profiles
- [ ] Search and filter profiles
- [ ] Duplicate profile functionality

##### Autofill Functionality

- [ ] Autofill on search page
- [ ] Autofill on passenger details page
- [ ] Handle form variations
- [ ] Error recovery and retry
- [ ] Progress feedback
- [ ] Performance monitoring

##### Data Validation

- [ ] Journey date validation
- [ ] Station code validation
- [ ] Passenger age validation
- [ ] Contact information validation
- [ ] Real-time validation feedback

##### Error Handling

- [ ] Network error scenarios
- [ ] Invalid data handling
- [ ] Page navigation errors
- [ ] Storage quota exceeded
- [ ] Error boundary functionality

##### Cross-browser Compatibility

- [ ] Chrome (latest)
- [ ] Firefox (with adaptations)
- [ ] Edge (Chromium-based)
- [ ] Safari (if supported)

## 🔧 Troubleshooting

### Common Issues

#### Extension Not Working

**Symptoms**: Extension icon is grayed out or not responding
**Solutions**:

1. Refresh the IRCTC page
2. Check if you're on the correct IRCTC domain
3. Restart the browser
4. Reinstall the extension

#### Autofill Fails

**Symptoms**: Form doesn't fill or partially fills
**Solutions**:

1. Wait for the page to load completely
2. Check if IRCTC has updated their form structure
3. Try manual filling first to ensure form accessibility
4. Clear browser cache and cookies
5. Check for JavaScript errors in console

#### Profiles Not Saving

**Symptoms**: Profiles disappear after browser restart
**Solutions**:

1. Check browser storage permissions
2. Ensure sufficient storage space
3. Check for browser storage quotas
4. Try creating a simple test profile
5. Export existing profiles as backup

#### Performance Issues

**Symptoms**: Slow autofill or browser lag
**Solutions**:

1. Reduce autofill speed in settings
2. Close unnecessary browser tabs
3. Clear browser cache
4. Disable other extensions temporarily
5. Check available system memory

### Error Messages

#### "Permission Denied"

- **Cause**: Browser blocked extension permissions
- **Solution**: Re-enable permissions in chrome://extensions/

#### "Storage Quota Exceeded"

- **Cause**: Too many profiles or large data
- **Solution**: Delete unused profiles or export/clear data

#### "Network Error"

- **Cause**: Poor internet connection or IRCTC server issues
- **Solution**: Check internet connection and retry

#### "Form Not Found"

- **Cause**: IRCTC page structure changed
- **Solution**: Report issue with page URL and browser version

#### "Invalid Profile Data"

- **Cause**: Corrupted or outdated profile format
- **Solution**: Re-create profile or import from backup

### Debug Mode

#### Enable Debug Logging

1. Open extension options
2. Go to Advanced Settings
3. Enable "Debug Mode"
4. Check browser console for detailed logs

#### Performance Monitoring

1. Enable "Performance Monitoring" in settings
2. View timing data in console
3. Report slow operations with details

#### Error Reporting

1. Copy error details from console
2. Include browser version and OS
3. Provide steps to reproduce
4. Attach profile data (without sensitive info)

### Recovery Procedures

#### Profile Recovery

1. Check for automatic backups in extension data
2. Look for exported JSON files
3. Recreate essential profiles manually
4. Import from cloud backup if available

#### Settings Reset

1. Go to extension options
2. Navigate to Data Management
3. Click "Reset All Settings"
4. Reconfigure preferences

#### Clean Installation

1. Export all profiles and settings
2. Remove extension completely
3. Clear browser data for extension
4. Reinstall from Chrome Web Store
5. Import saved data

## 🤝 Contributing

### Getting Started

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Make your changes with proper tests
4. Commit with conventional commit format
5. Push and create a pull request

### Contribution Guidelines

#### Code Quality

- Follow TypeScript and React best practices
- Maintain test coverage above 80%
- Use proper error handling
- Write clear, self-documenting code
- Follow existing code style

#### Commit Convention

```
type(scope): description

feat(profiles): add profile import functionality
fix(autofill): resolve form detection issue
docs(readme): update installation instructions
test(validation): add edge case tests
```

#### Pull Request Process

1. Ensure all tests pass
2. Update documentation if needed
3. Add changelog entry
4. Request review from maintainers
5. Address feedback promptly

### Development Environment

- Node.js 16+ required
- Chrome/Chromium for testing
- VSCode recommended with extensions:
  - TypeScript and JavaScript Language Features
  - ES7+ React/Redux/React-Native snippets
  - Tailwind CSS IntelliSense
  - Prettier - Code formatter

### Reporting Issues

1. Check existing issues first
2. Use issue templates
3. Provide detailed reproduction steps
4. Include browser and extension version
5. Add relevant screenshots or logs

### Feature Requests

1. Describe the use case clearly
2. Explain the expected behavior
3. Consider implementation complexity
4. Discuss with community first

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Plasmo Framework](https://plasmo.com/) for the excellent extension development platform
- [React](https://reactjs.org/) for the UI framework
- [Tailwind CSS](https://tailwindcss.com/) for styling utilities
- [Lucide](https://lucide.dev/) for beautiful icons
- [TypeScript](https://typescriptlang.org/) for type safety

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/Graviton17/IRCTC-Autofill/issues)
- **Discussions**: [GitHub Discussions](https://github.com/Graviton17/IRCTC-Autofill/discussions)
- **Email**: [support@example.com](mailto:support@example.com)

---

_Last updated: October 2025_
