import { normalizeTimelineEmailsDiffValue } from '@/activities/timeline-activities/utils/normalizeTimelineEmailsDiffValue';
import { createEmailsFromFieldValue } from '@/object-record/record-field/ui/meta-types/input/utils/createEmailsFromFieldValue';

describe('normalizeTimelineEmailsDiffValue', () => {
  it('decodes additional addresses and categories for display without a primary email', () => {
    const value = normalizeTimelineEmailsDiffValue({
      primaryEmail: null,
      additionalEmails: '["work@example.com"]',
      categories: '{"work@example.com":"work"}',
    });

    expect(createEmailsFromFieldValue(value)).toEqual([
      { email: 'work@example.com', category: 'work' },
    ]);
  });

  it('preserves already decoded addresses and categories', () => {
    const value = {
      primaryEmail: 'home@example.com',
      additionalEmails: ['work@example.com'],
      categories: { 'work@example.com': 'work' },
    };

    expect(normalizeTimelineEmailsDiffValue(value)).toEqual(value);
  });

  it('keeps a valid primary address when stored JSON is malformed', () => {
    const value = normalizeTimelineEmailsDiffValue({
      primaryEmail: 'home@example.com',
      additionalEmails: 'not json',
      categories: '[]',
    });

    expect(createEmailsFromFieldValue(value)).toEqual([
      { email: 'home@example.com' },
    ]);
  });
});
