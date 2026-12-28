import { useState } from 'react';
import { flushSync } from 'react-dom';
import { isDefined } from 'twenty-shared/utils';

import { useNumberFormat } from '@/localization/hooks/useNumberFormat';
import { getSeparatorsForNumberFormat } from '@/localization/utils/getSeparatorsForNumberFormat';
import { PERCENTAGE_VALUE_PRECISION } from '@/object-record/record-field/ui/constants/PercentageValuePrecision';
import { getNumberValueToPersist } from '@/object-record/record-field/ui/meta-types/input/utils/getNumberValueToPersist';
import { getFormattedRecordFilterNumberValue } from '@/object-record/record-filter/utils/getFormattedRecordFilterNumberValue';
import { parseLocalizedNumberInput } from '@/object-record/record-filter/utils/parseLocalizedNumberInput';

export type RecordFilterValueInputType =
  | 'text'
  | 'tel'
  | 'number'
  | 'percentage';

export const useRecordFilterValueInput = ({
  type,
  value,
  onValueChange,
}: {
  type: RecordFilterValueInputType;
  value: string;
  onValueChange: (value: string) => void;
}) => {
  const { formatNumber, numberFormat } = useNumberFormat();
  const [numberDraft, setNumberDraft] = useState<string | null>(null);

  const separators = getSeparatorsForNumberFormat(numberFormat);
  const isPercentage = type === 'percentage';
  const isNumber = type === 'number' || isPercentage;
  const inputValue =
    isPercentage && value !== '' && Number.isFinite(Number(value))
      ? parseFloat(
          (Number(value) * 100).toPrecision(PERCENTAGE_VALUE_PRECISION),
        ).toString()
      : value;

  const formattedNumber = isNumber
    ? getFormattedRecordFilterNumberValue({ value: inputValue, formatNumber })
    : undefined;

  const handleValueChange = (text: string) => {
    if (!isNumber) {
      onValueChange(text);
      return;
    }

    const inputText = isPercentage ? text.replace(/%\s*$/, '').trimEnd() : text;
    const parsedText = parseLocalizedNumberInput(inputText, separators);

    if (!isDefined(parsedText)) {
      return;
    }

    const newValue = /\d/.test(parsedText) ? parsedText.replace(/\.$/, '') : '';

    setNumberDraft(inputText);

    if (isPercentage) {
      const result = getNumberValueToPersist({
        newValue,
        numberType: 'percentage',
      });

      if (result.success) {
        onValueChange(result.value?.toString() ?? '');
      }
      return;
    }

    onValueChange(newValue);
  };

  const startEditing = () => {
    const startDraft = () =>
      setNumberDraft(inputValue.replace('.', separators.radix));

    if (isDefined(formattedNumber)) {
      flushSync(startDraft);
    } else if (isNumber) {
      startDraft();
    }
  };

  const stopEditing = () => setNumberDraft(null);

  const formattedValue =
    isPercentage && isDefined(formattedNumber)
      ? `${formattedNumber}%`
      : formattedNumber;

  return {
    displayedValue: numberDraft ?? formattedValue ?? value,
    handleValueChange,
    startEditing,
    stopEditing,
  };
};
