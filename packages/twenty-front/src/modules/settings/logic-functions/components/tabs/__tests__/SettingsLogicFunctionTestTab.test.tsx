import { MockedProvider } from '@apollo/client/testing/react';
import { fireEvent, render, screen } from '@testing-library/react';
import { type ReactNode } from 'react';

import { SettingsLogicFunctionTestTab } from '@/settings/logic-functions/components/tabs/SettingsLogicFunctionTestTab';

jest.mock('twenty-ui/components/code-editor', () => ({
  CodeEditorHeader: ({ endElement }: { endElement: ReactNode }) => endElement,
  CodeEditor: ({
    value,
    onChange,
  }: {
    value: string;
    onChange: (value: string) => void;
  }) => (
    <textarea
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  ),
}));

jest.mock('@/logic-functions/components/LogicFunctionExecutionResult', () => ({
  LogicFunctionExecutionResult: () => null,
}));

it('does not run the last valid input while the editor contains invalid JSON', () => {
  const handleExecute = jest.fn();

  render(
    <MockedProvider>
      <SettingsLogicFunctionTestTab
        logicFunctionId="test-function"
        handleExecute={handleExecute}
        formValues={{
          name: 'Test function',
          description: '',
          sourceHandlerCode: '',
          timeoutSeconds: 30,
          cronTriggerSettings: { pattern: '0 * * * *' },
          databaseEventTriggerSettings: null,
          httpRouteTriggerSettings: null,
          toolTriggerSettings: null,
          workflowActionTriggerSettings: null,
        }}
      />
    </MockedProvider>,
  );

  const input = screen.getByRole('textbox');
  const run = screen.getByRole('button', { name: 'Run Function' });
  const edit = (value: string) =>
    fireEvent.change(input, { target: { value } });

  edit('{"id":1}');
  edit('{"id":');
  fireEvent.click(run);
  expect(handleExecute).not.toHaveBeenCalled();
  expect(input).toHaveValue('{"id":');

  edit('{"id": 2}');
  fireEvent.click(run);
  expect(handleExecute).toHaveBeenCalledTimes(1);

  edit('');
  expect(run).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'Cron' }));
  expect(input).toHaveValue('{}');
  expect(run).toBeEnabled();
});
