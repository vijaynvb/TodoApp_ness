/** @jest-environment node */
import apiClient, { setAuthToken, setUnauthorizedHandler } from '../src/services/apiClient.js';

const rejectWith401 = (config) => Promise.reject({ config, response: { status: 401 } });
const request = () => apiClient.get('/tasks', { adapter: rejectWith401 }).catch(() => {});

test('signs out on a 401 only when a token was sent', async () => {
  const handler = jest.fn();
  setUnauthorizedHandler(handler);

  await request();
  expect(handler).not.toHaveBeenCalled();

  setAuthToken('test-token');
  await request();
  expect(handler).toHaveBeenCalledTimes(1);
});
