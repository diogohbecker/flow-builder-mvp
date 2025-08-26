# Flow Builder MVP

A comprehensive web application for creating and managing user acquisition flows for Nubank products across different countries.

## 🚀 Features

### Core Features Implemented

✅ **Product Flows Management**
- Create, edit, and delete flows for different products (Credit Card, Account, Loan, Crypto)
- Multi-country support (Brazil, Colombia, Mexico)
- Configurable data fields with types and validation
- Flow organization with tags and filtering

✅ **Customizable Steps**
- Visual step editor with drag-and-drop reordering
- Multiple field types: text, email, phone, number, select, radio, checkbox, date, file
- Field validation with custom error messages
- Conditional logic for dynamic flow paths
- Step-by-step configuration interface

✅ **Flow Builder Interface**
- Intuitive admin interface for flow creation
- Real-time preview mode
- Field property editor with validation rules
- Flow settings management
- Auto-save functionality

✅ **User-Facing Flow Renderer**
- Mobile-optimized progressive disclosure (one question per screen)
- Auto-save form input
- Progress tracking with visual indicators
- Form validation with helpful error messages
- Responsive design for all screen sizes

✅ **State Persistence**
- 15-day localStorage persistence for user progress
- Automatic progress restoration when users return
- Session management with expiration logic

✅ **Smart Routing & Branching**
- Conditional logic based on user input
- Dynamic step navigation
- Support for skipping or jumping to specific steps

✅ **Validation System**
- Comprehensive field validation (required, length, format, patterns)
- Real-time validation feedback
- Custom error messages
- Email and phone format validation

### Architecture

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS with custom Nubank design system colors
- **State Management**: Zustand with persistence middleware
- **Routing**: React Router for navigation
- **Icons**: Lucide React
- **Development**: Create React App with TypeScript template

## 🛠️ Tech Stack

- **React 18** - Modern React with hooks and concurrent features
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Zustand** - Lightweight state management
- **React Router** - Client-side routing
- **Lucide React** - Beautiful icons
- **UUID** - Unique identifier generation

## 📁 Project Structure

```
src/
├── components/
│   ├── FlowBuilder/          # Admin interface components
│   │   ├── FlowBuilder.tsx   # Main builder layout
│   │   ├── FlowList.tsx      # Flow management sidebar
│   │   ├── FlowEditor.tsx    # Flow editing interface
│   │   ├── StepEditor.tsx    # Step configuration
│   │   ├── FieldEditor.tsx   # Field property editor
│   │   ├── FlowSettings.tsx  # Flow settings modal
│   │   ├── FlowPreview.tsx   # Preview mode
│   │   └── CreateFlowModal.tsx # New flow creation
│   ├── FlowRunner/           # User-facing components
│   │   ├── FlowRunner.tsx    # Main flow experience
│   │   ├── StepRenderer.tsx  # Individual step rendering
│   │   └── ProgressBar.tsx   # Progress visualization
│   └── Navigation/
│       └── Navigation.tsx    # App navigation header
├── store/
│   ├── flowBuilderStore.ts   # Admin state management
│   └── flowRunnerStore.ts    # User flow state
├── types/
│   └── flow.ts              # TypeScript interfaces
└── App.tsx                  # Main application component
```

## 🎯 Key Components

### Flow Builder
- **Visual Flow Editor**: Drag-and-drop interface for creating flows
- **Step Configuration**: Configure fields, validation, and conditional logic
- **Field Types**: Support for 9 different field types with custom validation
- **Real-time Preview**: See exactly how flows will appear to users
- **Auto-save**: Automatic saving of changes with visual feedback

### Flow Runner
- **Progressive Disclosure**: One question per screen for optimal UX
- **Mobile-First Design**: Optimized for mobile devices
- **Smart Navigation**: Conditional routing based on user responses
- **Progress Tracking**: Visual progress bar with step indicators
- **Form Persistence**: Automatic saving of user progress

### State Management
- **Zustand Stores**: Separate stores for builder and runner functionality
- **Persistence**: localStorage integration for user progress
- **Real-time Updates**: Reactive state updates across components

## 🚀 Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm start
   ```

3. **Open Application**
   - Navigate to `http://localhost:3000`
   - Access Flow Builder at `/builder`
   - Preview flows at `/flow/:flowId`

## 💻 Usage

### Creating a Flow

1. **Navigate to Flow Builder** (`/builder`)
2. **Click "New Flow"** and configure basic settings
3. **Add Steps** using the step editor
4. **Configure Fields** for each step with validation rules
5. **Set up Conditional Logic** for dynamic routing
6. **Preview the Flow** to test user experience
7. **Save and Activate** the flow

### Managing Flows

- **View All Flows**: Sidebar shows all created flows with filtering
- **Edit Flows**: Click on any flow to modify steps and fields
- **Duplicate Flows**: Create copies for different countries/products
- **Flow Settings**: Configure metadata, status, and advanced options

### User Experience

- **Mobile-Optimized**: Flows are designed for mobile-first experience
- **Progressive Disclosure**: One question per screen
- **Auto-save**: Progress is automatically saved
- **Validation**: Real-time validation with helpful error messages
- **Progress Tracking**: Visual progress bar shows completion status

## 🎨 Design System

The application follows Nubank's design principles:

- **Purple Brand Colors**: Primary (#8A05BE), Dark (#6A0F8C), Light (#B744E6)
- **Typography**: Inter font family for modern readability
- **Spacing**: Consistent spacing scale using Tailwind CSS
- **Mobile-First**: Responsive design optimized for mobile devices
- **Accessibility**: Proper contrast ratios and keyboard navigation

## 🔧 Customization

### Adding New Field Types

1. Update the `FieldType` union in `src/types/flow.ts`
2. Add rendering logic in `StepRenderer.tsx`
3. Add configuration UI in `FieldEditor.tsx`
4. Update validation logic in stores

### Adding New Validation Rules

1. Extend `ValidationRule` type in `src/types/flow.ts`
2. Add validation logic in `flowRunnerStore.ts`
3. Update validation UI in `FieldEditor.tsx`

### Customizing Design

- Modify Tailwind config in `tailwind.config.js`
- Update color scheme in `src/index.css`
- Customize component styles using Tailwind utilities

## 🚀 Future Enhancements

The following features are planned for future releases:

### Version Control System
- Flow versioning with change tracking
- Rollback capabilities
- Version comparison interface

### Analytics Integration
- Step completion rates
- Drop-off analysis
- Time spent per step
- A/B testing capabilities

### Advanced Features
- Multi-language support
- Custom CSS injection for steps
- API integration for external data
- Workflow automation
- Team collaboration features

### Performance Optimizations
- Virtual scrolling for large flows
- Lazy loading of flow components
- Optimized bundle splitting
- Service worker for offline capability

## 📱 Mobile Optimization

The application is fully optimized for mobile devices:

- **Responsive Design**: Adapts to all screen sizes
- **Touch-Friendly**: Large touch targets and gestures
- **Progressive Web App Ready**: Can be installed as PWA
- **Performance**: Optimized loading and smooth animations
- **Accessibility**: Screen reader friendly and keyboard navigation

## 🤝 Contributing

This is an MVP implementation. For production use, consider:

1. **Backend Integration**: Replace mock data with real API calls
2. **Authentication**: Add user authentication and authorization
3. **Database**: Implement proper data persistence
4. **Testing**: Add comprehensive unit and integration tests
5. **Error Handling**: Implement robust error handling and logging
6. **Security**: Add input sanitization and CSRF protection

## 📄 License

This project is built for Nubank as per the provided Product Requirements Document (PRD).

---

Built with ❤️ using React, TypeScript, and Tailwind CSS.
