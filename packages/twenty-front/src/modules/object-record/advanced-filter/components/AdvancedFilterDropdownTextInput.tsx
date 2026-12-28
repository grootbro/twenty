import { useApplyObjectFilterDropdownFilterValue } from '@/object-record/object-filter-dropdown/hooks/useApplyObjectFilterDropdownFilterValue';
import { useIsPercentageRecordFilter } from '@/object-record/record-filter/hooks/useIsPercentageRecordFilter';
import { useRecordFilterValueInput } from '@/object-record/record-filter/hooks/useRecordFilterValueInput';
import { type RecordFilter } from '@/object-record/record-filter/types/RecordFilter';
import { TextInput } from '@/ui/input/components/TextInput';
import { useLingui } from '@lingui/react/macro';

type AdvancedFilterDropdownTextInputProps = {
  recordFilter: RecordFilter;
};

export const AdvancedFilterDropdownTextInput = ({
  recordFilter,
}: AdvancedFilterDropdownTextInputProps) => {
  const { t } = useLingui();
  const { applyObjectFilterDropdownFilterValue } =
    useApplyObjectFilterDropdownFilterValue();

  const isPercentage = useIsPercentageRecordFilter(recordFilter);
  const { displayedValue, handleValueChange, startEditing, stopEditing } =
    useRecordFilterValueInput({
      type: isPercentage ? 'percentage' : 'text',
      value: recordFilter.value,
      onValueChange: applyObjectFilterDropdownFilterValue,
    });

  return (
    <TextInput
      value={displayedValue}
      onChange={handleValueChange}
      onFocus={startEditing}
      onBlur={stopEditing}
      placeholder={t`Enter value`}
      fullWidth
    />
  );
};
