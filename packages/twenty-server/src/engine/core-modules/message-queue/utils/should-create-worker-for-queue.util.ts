import { MessageQueue } from 'src/engine/core-modules/message-queue/message-queue.constants';

export const shouldCreateWorkerForQueue = ({
  queueName,
  enabledQueues,
  excludedQueues,
}: {
  queueName: MessageQueue;
  enabledQueues: string[];
  excludedQueues: string[];
}): boolean => {
  // Existing deployments pin trigger workers before the record event queue exists.
  const queueNameForFilters =
    queueName === MessageQueue.recordEventTriggerQueue &&
    !enabledQueues.includes(queueName) &&
    !excludedQueues.includes(queueName)
      ? MessageQueue.triggerQueue
      : queueName;

  if (
    enabledQueues.length > 0 &&
    !enabledQueues.includes(queueNameForFilters)
  ) {
    return false;
  }

  return !excludedQueues.includes(queueNameForFilters);
};
