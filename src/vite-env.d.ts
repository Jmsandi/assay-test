/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

export type AssayCaptureEventType =
  | 'completed'
  | 'cancelled'
  | 'expired'
  | 'closed';

declare global {
  interface Window {
    Assay?: {
      version: string;
      open: (options: {
        captureUrl: string;
        onEvent?: (event: { type: AssayCaptureEventType }) => void;
        mode?: 'auto' | 'redirect' | 'tab' | 'popup';
      }) => { readonly mode: 'redirect' | 'tab' | 'popup'; close(): void };
    };
  }
}
