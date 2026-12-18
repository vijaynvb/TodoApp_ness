import { TextDecoder, TextEncoder } from 'node:util';
import '@testing-library/jest-dom';

// React Router needs these and jsdom does not provide them.
Object.assign(globalThis, { TextDecoder, TextEncoder });
