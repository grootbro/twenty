import { RecordFilterChipValueInput } from '@/object-record/record-filter/components/RecordFilterChipValueInput';
import { useIsPercentageRecordFilter } from '@/object-record/record-filter/hooks/useIsPercentageRecordFilter';
import { useUpsertRecordFilter } from '@/object-record/record-filter/hooks/useUpsertRecordFilter';
import { type RecordFilter } from '@/object-record/record-filter/types/RecordFilter';
import { getEditableChipValueInputId } from '@/views/editable-chip/utils/getEditableChipValueInputId';

type EditableFilterChipValueInputProps = {
  recordFilter: RecordFilter;
  onFocus?: () => void;
};

export const EditableFilterChipValueInput = ({
  recordFilter,
  onFocus,
}: EditableFilterChipValueInputProps) => {
  const { upsertRecordFilter } = useUpsertRecordFilter();

  const isPercentage = useIsPercentageRecordFilter(recordFilter);

  const getInputType = () => {
    switch (recordFilter.type) {
      case 'NUMBER':
        return isPercentage ? 'percentage' : 'number';
      case 'CURRENCY':
        return 'number';
      case 'PHONES':
        return 'tel';
      default:
        return 'text';
    }
  };

  const handleValueChange = (value: string) =>
    upsertRecordFilter({ ...recordFilter, value, displayValue: value });

  return (
    <RecordFilterChipValueInput
      id={getEditableChipValueInputId({ recordFilterId: recordFilter.id })}
      type={getInputType()}
      label={recordFilter.label}
      value={recordFilter.value}
      autoFocus={recordFilter.value === ''}
      onValueChange={handleValueChange}
      onFocus={onFocus}
    />
  );
};
