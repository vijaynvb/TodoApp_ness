import { useCallback } from 'react';
import { useParams } from 'react-router';
import { getTask } from '../services/taskService.js';
import { useAsyncData } from './useAsyncData.js';

/** The task named by the `:id` route parameter. */
export function useTask() {
  const { id } = useParams();
  return useAsyncData(useCallback(() => getTask(id), [id]));
}
