import { Address, isAddress } from "viem"
import computePoolAddr from "../utils/computPoolAddr"
import {
  UNISWAP_FACTORY_ADDR,
  UNISWAP_INIT_CODE_HASH,
  WETH_ADDR,
} from "../constants"
import { useQuery } from "@tanstack/react-query"
import axios from "axios"

const useTokenInfo = ({ ca }: { ca: Address }) => {
  const pairAddr = isAddress(ca)
    ? computePoolAddr({
        factoryAddress: UNISWAP_FACTORY_ADDR,
        tokenA: WETH_ADDR,
        tokenB: ca as `0x${string}`,
        initCodeHashManualOverride: UNISWAP_INIT_CODE_HASH,
      })
    : undefined

  const { data: startBlock } = useQuery({
    queryKey: ["start-block", ca],
    queryFn: async () => {
      try {
        const { data } = await axios.get(
          `https://api.etherscan.io/v2/api?chainid=8453&module=contract&action=getcontractcreation&contractaddresses=${ca}&apikey=VFXFZ5P54F4RCHJQISGM4A8ZAAGTFIS4RI`
        )
        return Number(data?.result?.[0]?.blockNumber ?? 0)
      } catch (err) {
        console.log(err)
        return 0
      }
    },
    enabled: isAddress(ca),
  })

  return { pairAddr, startBlock }
}

export default useTokenInfo
