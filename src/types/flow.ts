// Core data types for the flow builder application

export type ProductType = 'credit_card' | 'account' | 'loan' | 'crypto';
export type Country = 'BR' | 'CO' | 'MX';

export type FieldType = 'text' | 'email' | 'phone' | 'number' | 'select' | 'radio' | 'checkbox' | 'date' | 'file';

// Flow start configuration types
export type FlowTriggerType = 'webhook' | 'public_form' | 'email_link' | 'qr_code' | 'api' | 'scheduled' | 'manual';

export interface FlowTrigger {
  id: string;
  type: FlowTriggerType;
  name: string;
  description?: string;
  enabled: boolean;
  settings: FlowTriggerSettings;
}

export interface FlowTriggerSettings {
  // Webhook settings
  webhookUrl?: string;
  webhookMethod?: 'POST' | 'GET';
  webhookHeaders?: Record<string, string>;
  
  // Public form settings
  publicFormUrl?: string;
  publicFormTitle?: string;
  publicFormDescription?: string;
  allowAnonymous?: boolean;
  
  // Email link settings
  emailTemplate?: string;
  emailSubject?: string;
  emailSender?: string;
  
  // QR Code settings
  qrCodeData?: string;
  qrCodeSize?: number;
  
  // API settings
  apiKey?: string;
  apiEndpoint?: string;
  
  // Scheduled settings
  scheduleType?: 'once' | 'recurring';
  scheduleDate?: Date;
  scheduleRecurrence?: 'daily' | 'weekly' | 'monthly';
  
  // Manual settings
  requiresApproval?: boolean;
  approvers?: string[];
}

export interface FlowStartConfig {
  id: string;
  title: string;
  description?: string;
  triggers: FlowTrigger[];
  redirectAfterCompletion?: string;
  allowMultipleSubmissions?: boolean;
  expirationDate?: Date;
  requiresAuthentication?: boolean;
}

export interface ValidationRule {
  type: 'required' | 'minLength' | 'maxLength' | 'pattern' | 'min' | 'max' | 'email' | 'phone';
  value?: string | number;
  message: string;
}

export interface FieldOption {
  label: string;
  value: string;
  condition?: ConditionalLogic;
}

export interface FormField {
  id: string;
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  description?: string;
  options?: FieldOption[]; // For select, radio, checkbox fields
  validations: ValidationRule[];
  defaultValue?: string | number | boolean;
  required: boolean;
  maxLength?: number;
  minLength?: number;
}

export interface ConditionalLogic {
  field: string; // Field ID to check
  operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains' | 'not_contains';
  value: string | number | boolean;
  action: 'show' | 'hide' | 'goto_step' | 'skip_step';
  targetStepId?: string;
}

export interface StepDesign {
  backgroundColor?: string;
  textColor?: string;
  buttonColor?: string;
  layout?: 'centered' | 'left' | 'right';
  spacing?: 'compact' | 'normal' | 'spacious';
  customCSS?: string;
}

export interface FlowStep {
  id: string;
  name: string;
  title: string;
  description?: string;
  fields: FormField[];
  conditionalLogic: ConditionalLogic[];
  design?: StepDesign;
  order: number;
  isStartStep?: boolean;
  isEndStep?: boolean;
  nextStepId?: string; // Default next step if no conditions match
  communications?: Communication[];
}

export interface Communication {
  id: string;
  type: 'email' | 'sms' | 'push' | 'in_app';
  trigger: 'step_completed' | 'step_entered' | 'flow_completed' | 'flow_abandoned';
  template: string;
  subject?: string; // For emails
  delay?: number; // Minutes to wait before sending
  enabled: boolean;
}

export interface FlowVersion {
  id: string;
  version: string;
  createdAt: Date;
  createdBy: string;
  changes: string;
  isActive: boolean;
  flowData: Omit<Flow, 'versions'>;
}

export interface Flow {
  id: string;
  name: string;
  description: string;
  productType: ProductType;
  country: Country;
  startConfig?: FlowStartConfig;
  steps: FlowStep[];
  versions: FlowVersion[];
  currentVersionId: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  tags?: string[];
  estimatedCompletionTime?: number; // in minutes
}

export interface FlowProgress {
  flowId: string;
  userId: string;
  currentStepId: string;
  completedSteps: string[];
  formData: Record<string, any>;
  startedAt: Date;
  lastUpdatedAt: Date;
  expiresAt: Date; // 15 days from start
  completed: boolean;
  completedAt?: Date;
}

export interface FlowAnalytics {
  flowId: string;
  stepId: string;
  totalEntries: number;
  completions: number;
  dropOffs: number;
  averageTimeSpent: number; // in seconds
  conversionRate: number;
  date: Date;
}

export interface FlowTemplate {
  id: string;
  name: string;
  description: string;
  productType: ProductType;
  category: string;
  steps: Omit<FlowStep, 'id'>[];
  tags: string[];
  isPublic: boolean;
  createdBy: string;
  usageCount: number;
}

// Form submission types
export interface FormSubmission {
  stepId: string;
  fieldValues: Record<string, any>;
  timestamp: Date;
  isValid: boolean;
  validationErrors?: Record<string, string[]>;
}

// Navigation types
export interface NavigationState {
  currentStepId: string;
  canGoBack: boolean;
  canGoForward: boolean;
  totalSteps: number;
  currentStepIndex: number;
  completionPercentage: number;
}

// State management types
export interface FlowState {
  currentFlow: Flow | null;
  flows: Flow[];
  currentProgress: FlowProgress | null;
  formData: Record<string, any>;
  navigationState: NavigationState;
  isLoading: boolean;
  error: string | null;
}

export interface FlowBuilderState {
  flows: Flow[];
  selectedFlow: Flow | null;
  selectedStep: FlowStep | null;
  selectedField: FormField | null;
  isDirty: boolean;
  isSaving: boolean;
  previewMode: boolean;
  error: string | null;
}

// API types
export interface CreateFlowRequest {
  name: string;
  description: string;
  productType: ProductType;
  country: Country;
  steps?: Omit<FlowStep, 'id'>[];
}

export interface UpdateFlowRequest {
  id: string;
  name?: string;
  description?: string;
  steps?: FlowStep[];
  isActive?: boolean;
}

export interface FlowListResponse {
  flows: Flow[];
  total: number;
  page: number;
  limit: number;
}

// Utility types
export type FlowStepWithoutId = Omit<FlowStep, 'id'>;
export type FormFieldWithoutId = Omit<FormField, 'id'>;
export type PartialFlow = Partial<Flow>;
export type PartialFlowStep = Partial<FlowStep>;
