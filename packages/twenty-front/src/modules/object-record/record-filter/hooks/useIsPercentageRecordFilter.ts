import { fieldMetadataItemByIdSelector } from '@/object-metadata/states/fieldMetadataItemByIdSelector';
import { type RecordFilter } from '@/object-record/record-filter/types/RecordFilter';
import { useAtomFamilySelectorValue } from '@/ui/utilities/state/jotai/hooks/useAtomFamilySelectorValue';

export const useIsPercentageRecordFilter = (recordFilter: RecordFilter) => {
  const { foundFieldMetadataItem } = useAtomFamilySelectorValue(
    fieldMetadataItemByIdSelector,
    {
      fieldMetadataItemId:
        recordFilter.relationTargetFieldMetadataId ??
        recordFilter.fieldMetadataId,
    },
  );

  return (
    recordFilter.type === 'NUMBER' &&
    foundFieldMetadataItem?.settings?.type === 'percentage'
  );
};
