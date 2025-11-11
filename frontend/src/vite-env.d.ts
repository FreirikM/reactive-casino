/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_API_URL: string
    // lisage rohkem env muutujaid siia kui vaja
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}