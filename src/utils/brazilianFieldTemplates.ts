import { FormField, FieldType } from '../types/flow';

export interface FieldTemplate {
  id: string;
  name: string;
  label: string;
  description: string;
  icon: string;
  category: 'basic' | 'brazilian' | 'address' | 'financial';
  template: Omit<FormField, 'id'>;
}

export const brazilianFieldTemplates: FieldTemplate[] = [
  // Basic Fields
  {
    id: 'name',
    name: 'Full Name',
    label: 'Full Name',
    description: 'Field for user full name',
    icon: '👤',
    category: 'basic',
    template: {
      name: 'fullName',
      label: 'Full name',
      type: 'text',
      placeholder: 'Enter your full name',
      description: '',
      required: true,
      minLength: 2,
      maxLength: 100,
      validations: [
        { type: 'required', message: 'Name is required' },
        { type: 'minLength', value: 2, message: 'Name must be at least 2 characters' }
      ]
    }
  },
  {
    id: 'email',
    name: 'Email',
    label: 'Email',
    description: 'Field for email address',
    icon: '📧',
    category: 'basic',
    template: {
      name: 'email',
      label: 'Email',
      type: 'email',
      placeholder: 'your@email.com',
      description: '',
      required: true,
      validations: [
        { type: 'required', message: 'Email is required' },
        { type: 'email', message: 'Enter a valid email' }
      ]
    }
  },
  {
    id: 'phone',
    name: 'Phone',
    label: 'Phone',
    description: 'Field for Brazilian phone number',
    icon: '📱',
    category: 'basic',
    template: {
      name: 'phone',
      label: 'Phone',
      type: 'phone',
      placeholder: '(11) 99999-9999',
      description: 'Enter your phone with area code',
      required: true,
      validations: [
        { type: 'required', message: 'Phone is required' },
        { type: 'phone', message: 'Enter a valid phone number with area code' }
      ]
    }
  },

  // Brazilian Fields
  {
    id: 'cpf',
    name: 'CPF',
    label: 'CPF',
    description: 'Brazilian individual taxpayer ID',
    icon: '🆔',
    category: 'brazilian',
    template: {
      name: 'cpf',
      label: 'CPF',
      type: 'text',
      placeholder: '000.000.000-00',
      description: 'Enter only the CPF numbers',
      required: true,
      maxLength: 14,
      validations: [
        { type: 'required', message: 'CPF is required' },
        { type: 'pattern', value: '^\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}$', message: 'CPF must be in format 000.000.000-00' }
      ]
    }
  },
  {
    id: 'rg',
    name: 'RG',
    label: 'RG',
    description: 'General Registry (RG)',
    icon: '📄',
    category: 'brazilian',
    template: {
      name: 'rg',
      label: 'RG',
      type: 'text',
      placeholder: '00.000.000-0',
      description: 'Enter your RG',
      required: false,
      validations: []
    }
  },
  {
    id: 'birth_date',
    name: 'Birth Date',
    label: 'Birth Date',
    description: 'User birth date',
    icon: '🎂',
    category: 'brazilian',
    template: {
      name: 'birthDate',
      label: 'Birth date',
      type: 'date',
      placeholder: '',
      description: '',
      required: true,
      validations: [
        { type: 'required', message: 'Birth date is required' }
      ]
    }
  },

  // Address Fields
  {
    id: 'cep',
    name: 'ZIP Code',
    label: 'ZIP Code',
    description: 'Postal address code',
    icon: '📍',
    category: 'address',
    template: {
      name: 'cep',
      label: 'ZIP Code',
      type: 'text',
      placeholder: '00000-000',
      description: 'Enter ZIP code to automatically search address',
      required: true,
      maxLength: 9,
      validations: [
        { type: 'required', message: 'ZIP code is required' },
        { type: 'pattern', value: '^\\d{5}-\\d{3}$', message: 'ZIP code must be in format 00000-000' }
      ]
    }
  },
  {
    id: 'address',
    name: 'Address',
    label: 'Address',
    description: 'Street, avenue or address',
    icon: '🏠',
    category: 'address',
    template: {
      name: 'address',
      label: 'Address',
      type: 'text',
      placeholder: 'Street, Avenue, etc.',
      description: '',
      required: true,
      validations: [
        { type: 'required', message: 'Address is required' }
      ]
    }
  },
  {
    id: 'address_number',
    name: 'Number',
    label: 'Number',
    description: 'Address number',
    icon: '🔢',
    category: 'address',
    template: {
      name: 'addressNumber',
      label: 'Number',
      type: 'text',
      placeholder: '123',
      description: '',
      required: true,
      validations: [
        { type: 'required', message: 'Number is required' }
      ]
    }
  },
  {
    id: 'complement',
    name: 'Complement',
    label: 'Complement',
    description: 'Apartment, block, etc.',
    icon: '🏢',
    category: 'address',
    template: {
      name: 'complement',
      label: 'Complement',
      type: 'text',
      placeholder: 'Apt 101, Block A, etc.',
      description: 'Optional',
      required: false,
      validations: []
    }
  },
  {
    id: 'neighborhood',
    name: 'Neighborhood',
    label: 'Neighborhood',
    description: 'Address neighborhood',
    icon: '🏘️',
    category: 'address',
    template: {
      name: 'neighborhood',
      label: 'Neighborhood',
      type: 'text',
      placeholder: 'Neighborhood name',
      description: '',
      required: true,
      validations: [
        { type: 'required', message: 'Neighborhood is required' }
      ]
    }
  },
  {
    id: 'city',
    name: 'City',
    label: 'City',
    description: 'Address city',
    icon: '🏙️',
    category: 'address',
    template: {
      name: 'city',
      label: 'City',
      type: 'text',
      placeholder: 'City name',
      description: '',
      required: true,
      validations: [
        { type: 'required', message: 'City is required' }
      ]
    }
  },
  {
    id: 'state',
    name: 'State',
    label: 'State',
    description: 'State (UF)',
    icon: '🗺️',
    category: 'address',
    template: {
      name: 'state',
      label: 'State',
      type: 'select',
      placeholder: 'Select state',
      description: '',
      required: true,
      options: [
        { label: 'Acre', value: 'AC' },
        { label: 'Alagoas', value: 'AL' },
        { label: 'Amapá', value: 'AP' },
        { label: 'Amazonas', value: 'AM' },
        { label: 'Bahia', value: 'BA' },
        { label: 'Ceará', value: 'CE' },
        { label: 'Distrito Federal', value: 'DF' },
        { label: 'Espírito Santo', value: 'ES' },
        { label: 'Goiás', value: 'GO' },
        { label: 'Maranhão', value: 'MA' },
        { label: 'Mato Grosso', value: 'MT' },
        { label: 'Mato Grosso do Sul', value: 'MS' },
        { label: 'Minas Gerais', value: 'MG' },
        { label: 'Pará', value: 'PA' },
        { label: 'Paraíba', value: 'PB' },
        { label: 'Paraná', value: 'PR' },
        { label: 'Pernambuco', value: 'PE' },
        { label: 'Piauí', value: 'PI' },
        { label: 'Rio de Janeiro', value: 'RJ' },
        { label: 'Rio Grande do Norte', value: 'RN' },
        { label: 'Rio Grande do Sul', value: 'RS' },
        { label: 'Rondônia', value: 'RO' },
        { label: 'Roraima', value: 'RR' },
        { label: 'Santa Catarina', value: 'SC' },
        { label: 'São Paulo', value: 'SP' },
        { label: 'Sergipe', value: 'SE' },
        { label: 'Tocantins', value: 'TO' }
      ],
      validations: [
        { type: 'required', message: 'State is required' }
      ]
    }
  },

  // Financial Fields
  {
    id: 'income',
    name: 'Monthly Income',
    label: 'Monthly Income',
    description: 'Monthly income in reais',
    icon: '💰',
    category: 'financial',
    template: {
      name: 'monthlyIncome',
      label: 'Monthly income',
      type: 'number',
      placeholder: '5000.00',
      description: 'Enter your monthly income in reais',
      required: false,
      validations: [
        { type: 'min', value: 0, message: 'Income must be a positive value' }
      ]
    }
  },
  {
    id: 'bank',
    name: 'Bank',
    label: 'Bank',
    description: 'Select your bank',
    icon: '🏦',
    category: 'financial',
    template: {
      name: 'bank',
      label: 'Bank',
      type: 'select',
      placeholder: 'Select your bank',
      description: '',
      required: false,
      options: [
        { label: 'Nubank', value: 'nubank' },
        { label: 'Banco do Brasil', value: 'bb' },
        { label: 'Caixa Econômica Federal', value: 'caixa' },
        { label: 'Bradesco', value: 'bradesco' },
        { label: 'Itaú', value: 'itau' },
        { label: 'Santander', value: 'santander' },
        { label: 'BTG Pactual', value: 'btg' },
        { label: 'Inter', value: 'inter' },
        { label: 'C6 Bank', value: 'c6' },
        { label: 'Others', value: 'others' }
      ],
      validations: []
    }
  }
];

// Pre-defined sets for bulk creation
export interface FieldSet {
  id: string;
  name: string;
  description: string;
  icon: string;
  fields: string[]; // Template IDs
}

export const brazilianFieldSets: FieldSet[] = [
  {
    id: 'personal_info',
    name: 'Personal Information',
    description: 'Name, CPF, email and phone',
    icon: '👤',
    fields: ['name', 'cpf', 'email', 'phone']
  },
  {
    id: 'complete_address',
    name: 'Complete Address',
    description: 'ZIP code, address, number, neighborhood, city and state',
    icon: '📍',
    fields: ['cep', 'address', 'address_number', 'complement', 'neighborhood', 'city', 'state']
  },
  {
    id: 'financial_data',
    name: 'Financial Information',
    description: 'Monthly income and bank',
    icon: '💰',
    fields: ['income', 'bank']
  }
];

// Function to generate smart step names
export const generateStepName = (stepNumber: number, existingSteps: any[]): string => {
  const stepNames = [
    'Personal Information',
    'Contact Information', 
    'Address',
    'Financial Information',
    'Documents',
    'Review and Confirmation'
  ];

  // If it's the first step
  if (stepNumber === 1) {
    return 'Personal Information';
  }

  // If it's the last step (considering it will be the confirmation step)
  if (stepNumber > stepNames.length - 1) {
    return 'Review and Confirmation';
  }

  // Return name based on position
  return stepNames[stepNumber - 1] || `Step ${stepNumber}`;
};

// Function to generate smart step titles
export const generateStepTitle = (stepName: string): string => {
  const titleMap: Record<string, string> = {
    'Personal Information': 'Let\'s start with your personal information',
    'Contact Information': 'How can we reach you?',
    'Address': 'What is your address?',
    'Financial Information': 'Tell us about your financial situation',
    'Documents': 'We need some documents',
    'Review and Confirmation': 'Review your information'
  };

  return titleMap[stepName] || stepName;
};

// Function to generate smart step descriptions
export const generateStepDescription = (stepName: string): string => {
  const descriptionMap: Record<string, string> = {
    'Personal Information': 'We need some basic information to create your account.',
    'Contact Information': 'This information helps us contact you when necessary.',
    'Address': 'Your address is important for us to validate your identity.',
    'Financial Information': 'This information helps us offer the best products for you.',
    'Documents': 'For your security, we need to validate some documents.',
    'Review and Confirmation': 'Check if all information is correct before continuing.'
  };

  return descriptionMap[stepName] || 'Configure the necessary fields for this step.';
};
