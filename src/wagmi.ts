import { http, createConfig } from "wagmi"
import { base } from "wagmi/chains"
import { injected } from "wagmi/connectors"
import { RPC_URL } from "./constants"

export const config = createConfig({
  chains: [base],
  connectors: [injected()],
  transports: {
    [base.id]: http(RPC_URL, {batch: {batchSize: 100}}),
  },
})

declare module "wagmi" {
  interface Register {
    config: typeof config
  }
}
