# IRCTC Autofill Extension 🚂

A comprehensive browser extension for streamlining IRCTC train booking with intelligent autofill, profile management, and robust error handling.

## ✨ Features

### 🔄 Smart Profile Management

- **Multiple Profiles**: Create unlimited traveler profiles with journey and passenger details
- **Quick Access**: Enhanced profile selector with search and filtering
- **Data Validation**: Real-time validation with comprehensive error feedback
- **Import/Export**: Backup and restore profiles in JSON format
- **Usage Analytics**: Track profile usage for better organization

### 🤖 Intelligent Autofill

- **Smart Detection**: Automatically detects IRCTC booking forms
- **Progressive Filling**: Step-by-step form filling with visual feedback
- **Error Recovery**: Automatic retry with fallback strategies
- **Performance Monitoring**: Optimized filling with timing analytics
- **Visual Progress**: Real-time progress indicators and field highlighting

### 🛡️ Security & Privacy

- **Local Storage**: All data stored securely on your device
- **Data Encryption**: Sensitive information encrypted using Web Crypto API
- **No Tracking**: Zero analytics or user behavior tracking
- **Minimal Permissions**: Only essential browser permissions required

### 🎨 Modern User Experience

- **Responsive Design**: Works seamlessly on all screen sizes
- **Accessibility**: Full keyboard navigation and screen reader support
- **Error Handling**: Comprehensive error boundaries with user-friendly feedback
- **Loading States**: Clear progress indicators and loading feedback
- **Dark Mode**: Automatic theme detection and support

## 🚀 Quick Start

### Installation

1. Download from Chrome Web Store (coming soon)
2. Or build from source:
   ```bash
   git clone https://github.com/Graviton17/IRCTC-Autofill.git
   cd IRCTC-Autofill
   npm install
   npm run build
   ```

### Usage

1. **Create Profile**: Click extension icon → "Add New Profile"
2. **Fill Details**: Enter journey and passenger information
3. **Save Profile**: Click "Save Profile" to store for future use
4. **Autofill**: Navigate to IRCTC → Select profile → "Start Autofill"

## 🏗️ Architecture

### Technology Stack

- **Framework**: Plasmo (React-based extension framework)
- **Language**: TypeScript for type safety
- **UI**: React 18 with Tailwind CSS
- **Storage**: Chrome Storage API with encryption
- **Messaging**: Background-content script communication

### Project Structure

```
src/
├── components/          # UI components
│   ├── common/         # Reusable components
│   ├── popup/          # Popup interface
│   └── options/        # Options page
├── contexts/           # React Context providers
├── hooks/              # Custom React hooks
├── utils/              # Utility functions
├── types/              # TypeScript definitions
├── content/            # Content scripts
└── background/         # Background scripts
```

## 📚 Documentation

- **[Complete Documentation](docs/README.md)**: Comprehensive user and developer guide
- **[Implementation Guide](docs/implementation-guide.md)**: Detailed technical documentation

## 🧪 Development

### Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Type checking
npm run type-check
```

### Key Components

- **Profile Management**: CRUD operations with validation
- **Autofill Engine**: Smart form detection and filling
- **Error Handling**: Centralized error management system
- **Validation System**: Real-time form validation
- **Storage System**: Encrypted data persistence

## 🎯 Implementation Status

### ✅ Completed Features

- [x] **Foundation Components**: Button, Input, Card, LoadingSpinner, ErrorBoundary, Alert, Badge, Dropdown
- [x] **Popup Interface**: Profile selector, journey details, passenger forms, action buttons
- [x] **Options Page**: Profile management, settings, data management, help system
- [x] **State Management**: React Context with shared state across pages
- [x] **Content Scripts**: Intelligent IRCTC form detection and autofill
- [x] **Background Scripts**: Message handling and tab management
- [x] **Error Handling**: Comprehensive error boundaries and user feedback
- [x] **Validation System**: Real-time validation with field-specific feedback
- [x] **Documentation**: Complete user and developer guides

## 🔧 Technical Highlights

### Smart Autofill System

```typescript
// Intelligent form detection with multiple strategies
class IRCTCAutofiller {
  async fillForm(profile: Profile): Promise<AutofillResult>
  async detectFormType(): Promise<"search" | "passenger" | "payment">
  async fillWithRetry(fields: FormField[]): Promise<void>
}
```

### Comprehensive Error Handling

```typescript
// Centralized error management
const errorHandler = ErrorHandler.getInstance()
errorHandler.handleError(ErrorType.AUTOFILL, ErrorSeverity.HIGH, 'Fill failed')

// React error boundaries
<ErrorBoundary fallback={FallbackComponent}>
  <AppContent />
</ErrorBoundary>
```

### Real-time Validation

```typescript
// Form validation with immediate feedback
const { validateField, hasFieldError, getFieldErrorMessage } = useValidation()
const errors = validateField(value, "stationCode", fieldValidators.stationCode)
```

## 📊 Performance & Security

### Performance Features

- **Optimized Rendering**: React.memo and optimized re-renders
- **Debounced Validation**: Reduced validation calls during user input
- **Memory Management**: Efficient storage and cleanup
- **Progress Monitoring**: Real-time performance tracking

### Security Measures

- **Data Encryption**: AES-GCM encryption for sensitive data
- **Input Sanitization**: XSS prevention and data validation
- **Minimal Permissions**: Only necessary browser permissions
- **Local Storage**: No external data transmission

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -m 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [Plasmo Framework](https://plasmo.com/) for excellent extension development tools
- [React](https://reactjs.org/) for the powerful UI framework
- [Tailwind CSS](https://tailwindcss.com/) for utility-first styling
- [TypeScript](https://typescriptlang.org/) for type safety

---

**Made with ❤️ for Indian Railway travelers**

_Streamline your train booking experience with intelligent automation and robust profile management._

## Submit to the webstores

The easiest way to deploy your Plasmo extension is to use the built-in [bpp](https://bpp.browser.market) GitHub action. Prior to using this action however, make sure to build your extension and upload the first version to the store to establish the basic credentials. Then, simply follow [this setup instruction](https://docs.plasmo.com/framework/workflows/submit) and you should be on your way for automated submission!
