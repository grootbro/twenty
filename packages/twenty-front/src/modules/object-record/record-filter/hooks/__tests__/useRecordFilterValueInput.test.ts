import { act, renderHook } from '@testing-library/react';

import { useRecordFilterValueInput } from '@/object-record/record-filter/hooks/useRecordFilterValueInput';

describe('useRecordFilterValueInput', () => {
  it('edits a saved fraction as a percentage and stores the new fraction', () => {
    const onValueChange = jest.fn();
    const { result, rerender } = renderHook(
      (value: string) =>
        useRecordFilterValueInput({ type: 'percentage', value, onValueChange }),
      { initialProps: '0.29' },
    );

    expect(result.current.displayedValue).toBe('29%');
    act(() => result.current.startEditing());
    expect(result.current.displayedValue).toBe('29');
    expect(onValueChange).not.toHaveBeenCalled();

    act(() => result.current.handleValueChange('20'));
    expect(onValueChange).toHaveBeenLastCalledWith('0.2');
    rerender('0.2');
    expect(result.current.displayedValue).toBe('20');
    act(() => result.current.stopEditing());
    expect(result.current.displayedValue).toBe('20%');
  });

  it.each([
    ['percentage', '50%', '0.5'],
    ['percentage', '-12,5', '-0.125'],
    ['percentage', '33.3', '0.333'],
    ['percentage', '0', '0'],
    ['percentage', '', ''],
    ['number', '20', '20'],
    ['text', '20%', '20%'],
  ] as const)('converts %s input "%s" to "%s"', (type, text, expected) => {
    const onValueChange = jest.fn();
    const { result } = renderHook(() =>
      useRecordFilterValueInput({ type, value: '', onValueChange }),
    );

    act(() => result.current.handleValueChange(text));
    expect(onValueChange).toHaveBeenCalledWith(expected);
  });
});
