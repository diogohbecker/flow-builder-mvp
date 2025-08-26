import { FormField } from '../types/flow';

/**
 * Verifica se um campo está completamente configurado
 */
export const isFieldComplete = (field: FormField): boolean => {
  // Deve ter um label preenchido
  const hasLabel = field.label.trim().length > 0;
  
  // Se for um campo com opções (select, radio, checkbox), deve ter pelo menos uma opção
  const hasOptionsIfRequired = 
    !['select', 'radio', 'checkbox'].includes(field.type) || 
    !!(field.options && field.options.length > 0);
  
  return hasLabel && hasOptionsIfRequired;
};

/**
 * Verifica se um campo tem configurações obrigatórias pendentes
 */
export const hasRequiredFieldsIncomplete = (field: FormField): boolean => {
  return !isFieldComplete(field);
};

/**
 * Retorna o status visual do campo
 */
export const getFieldStatus = (field: FormField): 'complete' | 'incomplete' | 'empty' => {
  if (!field.label.trim()) {
    return 'empty';
  }
  
  if (isFieldComplete(field)) {
    return 'complete';
  }
  
  return 'incomplete';
};

/**
 * Conta quantos campos estão completos em uma lista
 */
export const countCompleteFields = (fields: FormField[]): { complete: number; total: number } => {
  const complete = fields.filter(isFieldComplete).length;
  return { complete, total: fields.length };
};
