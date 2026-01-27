import React from "react"
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts"
import { useGasPrice, usePublicClient } from "wagmi"
import { formatPrivateKey } from "../utils/formatPrivateKey"
import useSiphonData from "./useSiphonData"
import toast from "react-hot-toast"
import { createWalletClient, encodeFunctionData, http, parseEther } from "viem"
import { base } from "viem/chains"
import {
  MULTICALL_ADDR,
  RPC_URL,
  UNISWAP_ROUTER_ADDR,
  WETH_ADDR,
} from "../constants"
import helperAbi from "../abi/helperAbi"
import uniswapV2RouterAbi from "../abi/uniswapV2RouterAbi"

interface BotDataType {
  pk: string
  time: string
  count: string
  timerId: number
  whitelists: string[]
  setPk: (pk: string) => void
  setTime: (time: string) => void
  setTimerId: (timerId: number) => void
  setCount: (count: string) => void
  runBot: () => void
  stopBot: () => void
}

export const BotDataContext = React.createContext<BotDataType>({
  pk: "",
  time: "",
  count: "",
  timerId: 0,
  whitelists: [],
  setPk: () => {},
  setTime: () => {},
  setCount: () => {},
  setTimerId: () => {},
  runBot: () => {},
  stopBot: () => {},
})

export default function useBotData() {
  return React.useContext(BotDataContext)
}

const BOT_BUY_AMOUNT = 0.0001
const BOT_GAS_AMOUNT = 0.0000045

export const BotDataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [pk, setPk] = React.useState("")
  const [time, setTime] = React.useState("")
  const [timerId, setTimerId] = React.useState(0)
  const [count, setCount] = React.useState("")
  const { ca } = useSiphonData()
  const publicClient = usePublicClient()
  const [whitelists, setWhitelists] = React.useState<string[]>([])
  const {data: gasPrice} = useGasPrice()

  console.log(gasPrice)

  const runBot = async () => {
    if (timerId > 0) {
      clearInterval(timerId)
      setTimerId(0)
    }
    const mainPk = privateKeyToAccount(formatPrivateKey(pk))

    const walletClient = createWalletClient({
      chain: base,
      transport: http(RPC_URL),
      account: mainPk,
    })

    if (!ca) {
      toast.error("Please select a contract address first.")
      return
    }

    const newTimerId = setInterval(
      async () => {
        const pks = Array.from({ length: Number(count) || 1 }, () =>
          generatePrivateKey()
        )
        console.log(pks)
        const accounts = pks.map((pk) => privateKeyToAccount(pk))
        const disperseTxData = await publicClient.prepareTransactionRequest({
          account: mainPk,
          data: encodeFunctionData({
            abi: helperAbi,
            functionName: "disperseEther",
            args: [
              accounts.map((acc) => acc.address),
              accounts.map(() =>
                parseEther((BOT_BUY_AMOUNT + BOT_GAS_AMOUNT).toString())
              ),
            ],
          }),
          to: MULTICALL_ADDR,
          value: parseEther(
            (
              (BOT_BUY_AMOUNT + BOT_GAS_AMOUNT) *
              (Number(count) || 1)
            ).toString()
          ),
        })
        const signedDisperseTxData =
          await walletClient.signTransaction(disperseTxData)
        const disperseTx = await publicClient.sendRawTransaction({
          serializedTransaction: signedDisperseTxData,
        })
        await publicClient.waitForTransactionReceipt({
          hash: disperseTx,
        })
        console.log(disperseTx)

        await Promise.all(
          accounts.map(async (acc) => {
            const buyTxData = await publicClient.prepareTransactionRequest({
              account: acc,
              data: encodeFunctionData({
                abi: uniswapV2RouterAbi,
                functionName:
                  "swapExactETHForTokensSupportingFeeOnTransferTokens",
                args: [
                  0n,
                  [WETH_ADDR, ca as `0x${string}`],
                  acc.address,
                  BigInt(Date.now() + 1000 * 60 * 10),
                ],
              }),
              gas: 200000n,
              to: UNISWAP_ROUTER_ADDR,
              value: parseEther(BOT_BUY_AMOUNT.toString()),
            })
            const walletClientForAcc = createWalletClient({
              chain: base,
              transport: http(RPC_URL),
              account: acc,
            })
            const signedBuyTxData =
              await walletClientForAcc.signTransaction(buyTxData)
            await publicClient.sendRawTransaction({
              serializedTransaction: signedBuyTxData,
            })
          })
        )
        setWhitelists((prev) => [
          ...prev,
          ...accounts.map((acc) => acc.address),
        ])
      },
      (Number(time) || 1) * 1000
    ) as unknown as number
    setTimerId(newTimerId)
  }

  const stopBot = () => {
    if (timerId) {
      clearInterval(timerId)
      setTimerId(0)
    }
  }

  return (
    <BotDataContext.Provider
      value={{
        pk,
        time,
        count,
        timerId,
        whitelists,
        setPk,
        setTime,
        setCount,
        setTimerId,
        runBot,
        stopBot,
      }}
    >
      {children}
    </BotDataContext.Provider>
  )
}
