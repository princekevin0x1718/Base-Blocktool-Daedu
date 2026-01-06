import { Buffer } from "buffer"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import React from "react"
import ReactDOM from "react-dom/client"
import { WagmiProvider } from "wagmi"

import App from "./App.tsx"
import { config } from "./wagmi.ts"

import "./index.css"
import { Toaster } from "react-hot-toast"
import { BotDataProvider } from "./hooks/useBotData.tsx"
import { SiphonDataProvider } from "./hooks/useSiphonData.tsx"
import { SettingsProvider } from "./hooks/useSettings.tsx"

// @ts-ignore
globalThis.Buffer = Buffer

const queryClient = new QueryClient()

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <SiphonDataProvider>
          <SettingsProvider>
            <BotDataProvider>
              <App />
            </BotDataProvider>
          </SettingsProvider>
        </SiphonDataProvider>
        <Toaster position="top-right" />
      </QueryClientProvider>
    </WagmiProvider>
  </React.StrictMode>
)
