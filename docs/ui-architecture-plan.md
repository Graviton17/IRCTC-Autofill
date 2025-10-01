# IRCTC Autofill Extension - UI Architecture Plan

## Overview

This document outlines the comprehensive UI architecture for the IRCTC Autofill browser extension, built using the Plasmo framework. The design philosophy emphasizes **speed, efficiency, and user-friendliness** while maintaining a clear separation of concerns between quick actions and detailed management.

## Architecture Goals

### Primary Objectives

- **Immediate Accessibility**: Quick access to autofill functionality via popup
- **Comprehensive Management**: Detailed profile and settings management via options page
- **Data Persistence**: Reliable storage and retrieval of user profiles
- **User Experience**: Intuitive interface with minimal learning curve
- **Performance**: Fast loading and responsive interactions

### Design Principles

1. **Separation of Concerns**: Popup for actions, Options for management
2. **Progressive Disclosure**: Show essential features first, advanced features on demand
3. **Consistency**: Uniform design language across both pages
4. **Accessibility**: WCAG 2.1 AA compliance
5. **Mobile-First**: Responsive design for various screen sizes

## Technical Stack

### Core Technologies

- **Framework**: Plasmo (React-based browser extension framework)
- **UI Library**: React 18.2.0 with TypeScript
- **Styling**: Tailwind CSS for utility-first styling
- **State Management**: React hooks with Plasmo Storage API
- **Data Storage**: Chrome Storage API via @plasmohq/storage
- **Build Tool**: Plasmo CLI with TypeScript support
- **Icons**: Heroicons or Lucide React for consistent iconography

### Dependencies

```json
{
  "dependencies": {
    "plasmo": "0.90.5",
    "react": "18.2.0",
    "react-dom": "18.2.0",
    "@plasmohq/storage": "^1.15.0",
    "lucide-react": "^0.263.1",
    "clsx": "^2.0.0",
    "tailwind-merge": "^1.14.0"
  },
  "devDependencies": {
    "@types/chrome": "0.0.258",
    "@types/react": "18.2.48",
    "@types/react-dom": "18.2.18",
    "tailwindcss": "^3.3.0",
    "autoprefixer": "^10.4.14",
    "postcss": "^8.4.24",
    "typescript": "5.3.3"
  }
}
```

## Component Architecture

### Page Structure

```
├── popup.tsx (Popup Page - Quick Actions)
├── options.tsx (Options Page - Management)
├── components/
│   ├── common/
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Dropdown.tsx
│   │   └── Card.tsx
│   ├── popup/
│   │   ├── ProfileSelector.tsx
│   │   ├── JourneyDetails.tsx
│   │   ├── PassengerForm.tsx
│   │   └── ActionButtons.tsx
│   └── options/
│       ├── ProfileManager.tsx
│       ├── GlobalSettings.tsx
│       ├── DataImportExport.tsx
│       └── HelpSection.tsx
├── hooks/
│   ├── useProfiles.ts
│   ├── useStorage.ts
│   └── useAutofill.ts
├── types/
│   ├── Profile.ts
│   ├── Journey.ts
│   └── Passenger.ts
└── utils/
    ├── storage.ts
    ├── validation.ts
    └── constants.ts
```

## Data Models

### Core Types

```typescript
interface Profile {
  id: string
  name: string
  journeyDetails: JourneyDetails
  passengers: Passenger[]
  createdAt: Date
  updatedAt: Date
}

interface JourneyDetails {
  fromStation: string
  toStation: string
  journeyDate: string
  trainClass: TrainClass
  quota: Quota
}

interface Passenger {
  id: string
  fullName: string
  age: number
  gender: Gender
  berthPreference: BerthPreference
}
```

## State Management Strategy

### Global State

- **Profiles**: Managed via Plasmo Storage API
- **Settings**: Global extension settings
- **Current Profile**: Active profile being edited/used

### Local State

- **Form Data**: Temporary form state in popup
- **UI State**: Loading states, modal visibility, form validation

### Data Flow

1. **Popup → Content Script**: Send autofill data
2. **Options → Storage**: Save/load profiles and settings
3. **Background → Popup**: Profile synchronization
4. **Storage → All Components**: Persistent data retrieval

## Implementation Phases

### Phase 1: Core Infrastructure (Week 1)

- [ ] Set up TypeScript interfaces and types
- [ ] Configure Tailwind CSS with Plasmo
- [ ] Install and configure required dependencies
- [ ] Implement storage utilities and hooks
- [ ] Create basic component architecture with Tailwind classes
- [ ] Set up utility functions (clsx, tailwind-merge)
- [ ] Configure PostCSS and autoprefixer

### Phase 2: Popup Page (Week 2)

- [ ] Implement profile selector component
- [ ] Build journey details form
- [ ] Create dynamic passenger form system
- [ ] Add primary action buttons
- [ ] Integrate with content script communication

### Phase 3: Options Page (Week 3)

- [ ] Build profile management interface
- [ ] Implement global settings panel
- [ ] Create import/export functionality
- [ ] Add help and documentation section

### Phase 4: Integration & Polish (Week 4)

- [ ] Connect popup and options pages
- [ ] Implement data validation and error handling
- [ ] Add loading states and user feedback
- [ ] Perform accessibility audit and improvements
- [ ] Comprehensive testing and bug fixes

## Design System

### Tailwind CSS Configuration

```javascript
// tailwind.config.js
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx}", "./popup.tsx", "./options.tsx"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#e3f2fd",
          100: "#bbdefb",
          500: "#1976d2",
          600: "#1565c0",
          700: "#0d47a1"
        },
        secondary: {
          50: "#fff3e0",
          100: "#ffe0b2",
          500: "#f57c00",
          600: "#ef6c00",
          700: "#e65100"
        },
        success: {
          50: "#e8f5e8",
          500: "#388e3c",
          600: "#2e7d32"
        },
        error: {
          50: "#ffebee",
          500: "#d32f2f",
          600: "#c62828"
        },
        warning: {
          50: "#fffde7",
          500: "#f9a825",
          600: "#f57f17"
        }
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"]
      },
      spacing: {
        18: "4.5rem",
        88: "22rem"
      },
      animation: {
        "fade-in": "fadeIn 0.2s ease-in-out",
        "slide-up": "slideUp 0.3s ease-out"
      }
    }
  },
  plugins: [require("@tailwindcss/forms"), require("@tailwindcss/typography")]
}
```

### Typography Classes

- **Headers**: `text-lg md:text-xl font-medium text-gray-900`
- **Body Text**: `text-sm text-gray-700`
- **Labels**: `text-xs font-medium text-gray-600 uppercase tracking-wide`
- **Buttons**: `text-sm font-medium`

### Utility Classes

- **Spacing**: Using Tailwind's default scale (p-1, p-2, p-4, etc.)
- **Layout**: `flex`, `grid`, `space-y-4`, `gap-4`
- **xl**: 32px
- **xxl**: 48px

## Accessibility Requirements

### WCAG 2.1 AA Compliance

- [ ] Color contrast ratio ≥ 4.5:1
- [ ] Keyboard navigation support
- [ ] Screen reader compatibility
- [ ] Focus management
- [ ] Alternative text for images
- [ ] Semantic HTML structure

### Keyboard Shortcuts

- **Tab**: Navigate between form fields
- **Enter**: Submit forms or activate buttons
- **Escape**: Close modals or cancel actions
- **Space**: Toggle checkboxes and dropdowns

## Performance Considerations

### Optimization Strategies

- **Code Splitting**: Separate popup and options bundles
- **Lazy Loading**: Load components on demand
- **Memoization**: React.memo for expensive components
- **Storage Optimization**: Compress and cache profile data
- **Bundle Size**: Target < 1MB total extension size

### Metrics to Track

- Extension load time
- Popup open speed
- Form submission response time
- Storage read/write performance
- Memory usage

## Security & Privacy

### Data Protection

- All data stored locally using Chrome Storage API
- No external API calls or data transmission
- Profile data encrypted if sensitive information is stored
- Clear data deletion mechanisms

### Permission Model

- Minimal required permissions
- Clear explanation of permission usage
- User consent for data storage and access

## Testing Strategy

### Unit Testing

- Component rendering and behavior
- Utility function validation
- State management logic
- Storage operations

### Integration Testing

- Popup to content script communication
- Options page profile management
- Cross-component data flow
- Storage persistence

### User Acceptance Testing

- Real-world autofill scenarios
- Profile management workflows
- Import/export functionality
- Accessibility compliance

## Documentation Standards

### Code Documentation

- JSDoc comments for all public functions
- TypeScript interfaces for all data structures
- README files for complex components
- Inline comments for business logic

### User Documentation

- Installation and setup guide
- Feature usage tutorials
- Troubleshooting FAQ
- Privacy and security information

---

**Document Version**: 1.0  
**Last Updated**: October 1, 2025  
**Author**: Extension Development Team  
**Review Status**: Draft
