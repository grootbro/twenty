import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { useGraphWidgetValueFormatter } from '@/page-layout/widgets/graph/hooks/useGraphWidgetValueFormatter';
import { getChartValueFormatOptions } from '@/page-layout/widgets/graph/utils/getChartValueFormatOptions';
import { formatGraphValue } from '@/page-layout/widgets/graph/utils/graphFormatters';
import { renderHook } from '@testing-library/react';
import { FieldMetadataType } from 'twenty-shared/types';
import {
  AggregateOperations,
  ChartNumberFormat,
} from '~/generated-metadata/graphql';

describe('getChartValueFormatOptions', () => {
  const aggregateFieldMetadataItem = {
    id: 'score-field-id',
    type: FieldMetadataType.NUMBER,
    settings: {
      decimals: 2,
      type: 'number',
    },
  } as FieldMetadataItem;

  const percentageField = {
    id: 'percentage-field-id',
    type: FieldMetadataType.NUMBER,
    settings: { type: 'percentage', decimals: 2 },
  } as FieldMetadataItem;

  const aggregateCurrencyFieldMetadataItem = {
    id: 'revenue-field-id',
    type: FieldMetadataType.CURRENCY,
  } as FieldMetadataItem;

  const aggregateRatingFieldMetadataItem = {
    id: 'rating-field-id',
    type: FieldMetadataType.RATING,
  } as FieldMetadataItem;

  it.each([
    [AggregateOperations.AVG, ChartNumberFormat.SHORT],
    [AggregateOperations.SUM, ChartNumberFormat.FULL],
    [AggregateOperations.MIN, null],
    [AggregateOperations.MAX, undefined],
  ] as const)(
    'shows the percentage unit and field precision for %s with format %s',
    (aggregateOperation, numberFormat) => {
      const formatOptions = getChartValueFormatOptions({
        aggregateOperation,
        aggregateFieldMetadataId: percentageField.id,
        fieldMetadataItems: [aggregateFieldMetadataItem, percentageField],
        numberFormat,
      });

      const { result } = renderHook(() =>
        useGraphWidgetValueFormatter(formatOptions),
      );

      expect(result.current(0.1583, 'label')).toBe('15.83%');
      expect(result.current(0.1667, 'label')).toBe('16.67%');
      expect(result.current(0.5, 'axis')).toBe('50%');
      expect(result.current(0.63441, 'tooltip')).toBe('63.44%');
    },
  );

  it('keeps a count of percentage values in units of records', () => {
    const formatOptions = getChartValueFormatOptions({
      aggregateOperation: AggregateOperations.COUNT_NOT_EMPTY,
      aggregateFieldMetadataId: percentageField.id,
      fieldMetadataItems: [percentageField],
      numberFormat: ChartNumberFormat.SHORT,
    });

    expect(formatGraphValue(1200, formatOptions)).toBe('1.2k');
  });

  it.each([
    AggregateOperations.AVG,
    AggregateOperations.MAX,
    AggregateOperations.MIN,
    AggregateOperations.SUM,
  ])(
    'should honor the aggregate number field decimal setting for %s',
    (aggregateOperation) => {
      const formatOptions = getChartValueFormatOptions({
        aggregateOperation,
        aggregateFieldMetadataId: aggregateFieldMetadataItem.id,
        fieldMetadataItems: [aggregateFieldMetadataItem],
        numberFormat: ChartNumberFormat.FULL,
      });

      expect(formatGraphValue(123.4567, formatOptions)).toBe('123.46');
    },
  );

  it.each([
    AggregateOperations.AVG,
    AggregateOperations.MAX,
    AggregateOperations.MIN,
    AggregateOperations.SUM,
  ])(
    'should format aggregate currency fields with two decimals for %s',
    (aggregateOperation) => {
      const formatOptions = getChartValueFormatOptions({
        aggregateOperation,
        aggregateFieldMetadataId: aggregateCurrencyFieldMetadataItem.id,
        fieldMetadataItems: [aggregateCurrencyFieldMetadataItem],
        numberFormat: ChartNumberFormat.FULL,
      });

      expect(formatGraphValue(123.4567, formatOptions)).toBe('123.46');
    },
  );

  it.each([
    AggregateOperations.AVG,
    AggregateOperations.MAX,
    AggregateOperations.MIN,
  ])(
    'should format aggregate rating fields with one decimal for %s',
    (aggregateOperation) => {
      const formatOptions = getChartValueFormatOptions({
        aggregateOperation,
        aggregateFieldMetadataId: aggregateRatingFieldMetadataItem.id,
        fieldMetadataItems: [aggregateRatingFieldMetadataItem],
        numberFormat: ChartNumberFormat.FULL,
      });

      expect(formatGraphValue(3.6667, formatOptions)).toBe('3.7');
    },
  );

  it('should keep the short format compact', () => {
    const formatOptions = getChartValueFormatOptions({
      aggregateOperation: AggregateOperations.SUM,
      aggregateFieldMetadataId: aggregateFieldMetadataItem.id,
      fieldMetadataItems: [aggregateFieldMetadataItem],
      numberFormat: ChartNumberFormat.SHORT,
    });

    expect(formatGraphValue(123.4567, formatOptions)).toBe('123.5');
  });

  it.each([
    AggregateOperations.COUNT,
    AggregateOperations.COUNT_EMPTY,
    AggregateOperations.COUNT_FALSE,
    AggregateOperations.COUNT_NOT_EMPTY,
    AggregateOperations.COUNT_TRUE,
    AggregateOperations.COUNT_UNIQUE_VALUES,
    AggregateOperations.PERCENTAGE_EMPTY,
    AggregateOperations.PERCENTAGE_NOT_EMPTY,
  ])(
    'should ignore the aggregate number field decimal setting for %s',
    (aggregateOperation) => {
      const formatOptions = getChartValueFormatOptions({
        aggregateOperation,
        aggregateFieldMetadataId: aggregateFieldMetadataItem.id,
        fieldMetadataItems: [aggregateFieldMetadataItem],
        numberFormat: ChartNumberFormat.FULL,
      });

      expect(formatOptions.decimals).toBeUndefined();
    },
  );
});
