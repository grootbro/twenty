import { isNonEmptyString, isString } from '@sniptt/guards';
import { parseJson } from 'twenty-shared/utils';

import { type FieldEmailsValue } from '@/object-record/record-field/ui/types/FieldMetadata';
import { emailsFieldValueSchema } from '@/object-record/record-field/ui/validation-schemas/emailsFieldValueSchema';

export const normalizeTimelineEmailsDiffValue = (
  value: Record<string, unknown>,
): FieldEmailsValue => {
  const additionalEmails = isString(value.additionalEmails)
    ? parseJson<unknown>(value.additionalEmails)
    : value.additionalEmails;

  const categories = emailsFieldValueSchema.shape.categories.safeParse(
    isString(value.categories)
      ? parseJson<unknown>(value.categories)
      : value.categories,
  );

  return {
    primaryEmail: isString(value.primaryEmail) ? value.primaryEmail : '',
    additionalEmails: Array.isArray(additionalEmails)
      ? additionalEmails.filter(isNonEmptyString)
      : null,
    categories: categories.success ? categories.data : null,
  };
};
