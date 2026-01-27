import { useQuery } from "@tanstack/react-query"
import axios from "axios"
import { Address, formatEther, Hex, isAddress } from "viem"
import { useReadContract } from "wagmi"
import uniswapV2PairAbi from "../abi/uniswapV2PairAbi"
import getWhitelists from "../utils/getWhitelists"
import { WETH_ADDR } from "../constants"
import { getPrivateKeyToAddress } from "../utils"

const useTokenIncome = ({
  ca,
  pair,
  startBlock,
  deployerPK,
  enabled,
}: {
  ca: Address
  pair: Address
  startBlock: Number
  deployerPK: Hex
  enabled: boolean
}) => {
  const { data: token0 } = useReadContract({
    abi: uniswapV2PairAbi,
    address: pair as `0x${string}`,
    functionName: "token0",
    query: {
      enabled: Boolean(pair),
    },
  })

  const { data } = useQuery({
    queryKey: ["swaps", ca, pair, deployerPK],
    queryFn: async () => {
      try {
        const { data } = await axios.post(
          "https://api.hopex.pro/api/token/incomes",
          {
            chainId: 8453,
            lp: pair,
            startBlock,
            whitelists: [...getWhitelists(), pair, getPrivateKeyToAddress(deployerPK) ?? ""],
            isToken0: token0?.toLowerCase() === WETH_ADDR.toLowerCase(),
          }
        )

        return {
          income: Number(formatEther(data.income ?? "0")),
          swaps: data.swaps,
        }
      } catch (err) {
        console.log(err)
        return { income: 0, swaps: [] }
      }
    },
    enabled: isAddress(ca) && isAddress(token0 ?? "") && enabled,
    refetchIntervalInBackground: true,
  })

  return data
}

export default useTokenIncome
