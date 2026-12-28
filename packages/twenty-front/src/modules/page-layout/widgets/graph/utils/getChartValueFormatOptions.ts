import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { type AggregateOperations } from '@/object-record/record-table/constants/AggregateOperations';
import { NON_STANDARD_AGGREGATE_OPERATION_OPTIONS } from '@/object-record/record-table/record-table-footer/constants/NonStandardAggregateOperationsOptions';
import { type GraphWidgetValueFormatterOptions } from '@/page-layout/widgets/graph/hooks/useGraphWidgetValueFormatter';
import { getChartValueDisplayType } from '@/page-layout/widgets/graph/utils/getChartValueDisplayType';
import { FieldMetadataType } from 'twenty-shared/types';
import { findById, isDefined } from 'twenty-shared/utils';
import {
  type AggregateOperations as GeneratedAggregateOperations,
  type ChartNumberFormat,
} from '~/generated-metadata/graphql';

type GetChartValueFormatOptionsParams = {
  aggregateOperation: GeneratedAggregateOperations;
  aggregateFieldMetadataId: string;
  fieldMetadataItems: FieldMetadataItem[];
  numberFormat: ChartNumberFormat | null | undefined;
};

const getAggregateFieldDecimals = (
  aggregateFieldMetadataItem: FieldMetadataItem | undefined,
): number | undefined => {
  switch (aggregateFieldMetadataItem?.type) {
    case FieldMetadataType.CURRENCY:
      return 2;
    case FieldMetadataType.RATING:
      return 1;
    case FieldMetadataType.NUMBER: {
      const aggregateFieldSettings = aggregateFieldMetadataItem.settings;

      return isDefined(aggregateFieldSettings) &&
        'decimals' in aggregateFieldSettings
        ? aggregateFieldSettings.decimals
        : undefined;
    }
    default:
      return undefined;
  }
};

export const getChartValueFormatOptions = ({
  aggregateOperation,
  aggregateFieldMetadataId,
  fieldMetadataItems,
  numberFormat,
}: GetChartValueFormatOptionsParams): GraphWidgetValueFormatterOptions => {
  const aggregateFieldMetadataItem = fieldMetadataItems.find(
    findById(aggregateFieldMetadataId),
  );

  const shouldUseAggregateFieldFormat =
    NON_STANDARD_AGGREGATE_OPERATION_OPTIONS.includes(
      aggregateOperation as AggregateOperations,
    );

  const decimals = shouldUseAggregateFieldFormat
    ? getAggregateFieldDecimals(aggregateFieldMetadataItem)
    : undefined;

  if (
    shouldUseAggregateFieldFormat &&
    aggregateFieldMetadataItem?.type === FieldMetadataType.NUMBER &&
    aggregateFieldMetadataItem.settings?.type === 'percentage'
  ) {
    return { decimals, displayType: 'percentage' };
  }

  return {
    decimals,
    displayType: getChartValueDisplayType(numberFormat),
    axisDisplayType: 'shortNumber',
    tooltipDisplayType: 'number',
  };
};
