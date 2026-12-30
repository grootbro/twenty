import { act, renderHook } from '@testing-library/react';

import { useLogicFunctionForm } from '@/logic-functions/hooks/useLogicFunctionForm';

jest.mock('@/logic-functions/hooks/useGetOneLogicFunction', () => {
  const logicFunction = { name: 'Original' };

  return {
    useGetOneLogicFunction: () => ({ logicFunction, loading: false }),
  };
});

jest.mock('@/logic-functions/hooks/useGetLogicFunctionSourceCode', () => ({
  useGetLogicFunctionSourceCode: () => ({
    sourceHandlerCode: 'original code',
    loading: false,
  }),
}));

const mockUpdateLogicFunction = jest.fn();

jest.mock('@/logic-functions/hooks/usePersistLogicFunction', () => ({
  usePersistLogicFunction: () => ({
    updateLogicFunction: mockUpdateLogicFunction,
  }),
}));

jest.mock('twenty-shared/logic-function', () => ({
  getInputSchemaFromSourceCode: async () => ({ type: 'object' }),
}));

describe('useLogicFunctionForm', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockUpdateLogicFunction
      .mockReset()
      .mockResolvedValue({ status: 'successful' });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('sends a committed rename even when the page unmounts immediately', async () => {
    const { result, unmount } = renderHook(() =>
      useLogicFunctionForm({ logicFunctionId: 'one' }),
    );

    await act(async () => {
      const saved = result.current.saveName('Renamed');

      unmount();
      await expect(saved).resolves.toBe(true);
    });

    expect(mockUpdateLogicFunction).toHaveBeenCalledWith({
      input: {
        id: 'one',
        update: expect.objectContaining({ name: 'Renamed' }),
      },
    });
  });

  it('keeps the original name when the mutation fails', async () => {
    mockUpdateLogicFunction.mockResolvedValueOnce({ status: 'failed' });
    const { result } = renderHook(() =>
      useLogicFunctionForm({ logicFunctionId: 'one' }),
    );

    await act(async () => {
      await expect(result.current.saveName('Rejected')).resolves.toBe(false);
    });

    expect(result.current.formValues.name).toBe('Original');
  });

  it('keeps the new name in edits made before the rename completes', async () => {
    const { result } = renderHook(() =>
      useLogicFunctionForm({ logicFunctionId: 'one' }),
    );

    act(() => {
      void result.current.saveName('Renamed');
    });

    await act(async () => {
      await result.current.onChange('description')('New description');
      jest.runOnlyPendingTimers();
    });

    expect(mockUpdateLogicFunction).toHaveBeenLastCalledWith({
      input: {
        id: 'one',
        update: expect.objectContaining({
          name: 'Renamed',
          description: 'New description',
        }),
      },
    });
  });

  it('includes pending code edits and never replays the old name', async () => {
    const onSourceHandlerCodeSaved = jest.fn();
    const { result } = renderHook(() =>
      useLogicFunctionForm({
        logicFunctionId: 'one',
        onSourceHandlerCodeSaved,
      }),
    );

    await act(async () => {
      await result.current.onChange('sourceHandlerCode')('updated code');
    });

    expect(mockUpdateLogicFunction).not.toHaveBeenCalled();

    await act(async () => {
      await result.current.saveName('Renamed');
    });

    jest.runOnlyPendingTimers();

    expect(mockUpdateLogicFunction).toHaveBeenCalledTimes(1);
    expect(mockUpdateLogicFunction).toHaveBeenCalledWith({
      input: {
        id: 'one',
        update: expect.objectContaining({
          name: 'Renamed',
          sourceHandlerCode: 'updated code',
        }),
      },
    });
    expect(onSourceHandlerCodeSaved).toHaveBeenCalledTimes(1);
    expect(result.current.formValues.name).toBe('Renamed');
  });
});
