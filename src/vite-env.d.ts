/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_USE_MOCKS?: string;
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_KEY_BID_MANAGER?: string;
  readonly VITE_API_KEY_STANDARD_ASSOCIATE?: string;
  readonly VITE_API_KEY_EXECUTIVE_CLEARED?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
