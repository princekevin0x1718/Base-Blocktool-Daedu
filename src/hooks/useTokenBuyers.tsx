import { useQuery } from "@tanstack/react-query";
import {
  Address,
  decodeAbiParameters,
  Hex,
  isAddress,
  parseAbiItem,
} from "viem";
import getWhitelists from "../utils/getWhitelists";
import axios from "axios";
import { usePublicClient } from "wagmi";
import { useBlockNumber } from "wagmi";
import { getPrivateKeyToAddress, retry } from "../utils";
import computePoolAddr from "../utils/computPoolAddr";
import {
  UNISWAP_FACTORY_ADDR,
  UNISWAP_INIT_CODE_HASH,
  WETH_ADDR,
} from "../constants";

const useTokenBuyers = ({
  ca,
  deployerPK,
  fromBlock,
}: {
  ca: Address;
  deployerPK?: Hex;
  fromBlock?: number;
}) => {
  const publicClient = usePublicClient();

  const pair = isAddress(ca)
    ? computePoolAddr({
        tokenA: WETH_ADDR,
        tokenB: ca,
        factoryAddress: UNISWAP_FACTORY_ADDR,
        initCodeHashManualOverride: UNISWAP_INIT_CODE_HASH,
      })
    : "";

  const { data: blockNumber } = useBlockNumber();
  const whitelists = [
    ...getWhitelists(),
    ca,
    pair,
    getPrivateKeyToAddress(deployerPK ?? "0x") ?? "",
  ];

  const { data: prevBuyers } = useQuery({
    queryKey: ["prev-buyers", ca],
    queryFn: async () => {
      const buyers = await retry(
        async () => {
          const { data } = await axios.get(
            `https://api.etherscan.io/v2/api?chainid=8453&module=account&action=tokentx&contractaddress=${ca}&startblock=0&endblock=999999999&sort=desc&apikey=VFXFZ5P54F4RCHJQISGM4A8ZAAGTFIS4RI`
          );

          if (data.status === "0") throw new Error("Etherscan API error");

          const buyers = data?.result?.map((item: any) => item?.to);

          return buyers.reverse();
        },
        {
          maxRetries: 100,
          delay: 0,
        }
      );

      return buyers;
    },
    enabled: isAddress(ca),
  });

  const { data: newBuyers } = useQuery({
    queryKey: ["buyers", ca],
    queryFn: async () => {
      const logs = await publicClient.getLogs({
        event: parseAbiItem(
          "event Transfer(address indexed from, address indexed to, uint256 value)"
        ),
        address: ca as `0x${string}`,
        fromBlock: fromBlock
          ? BigInt(fromBlock)
          : (blockNumber ?? 21667709n) - 5000n,
      });
      const buyers = logs.map(
        (log) => decodeAbiParameters([{ type: "address" }], log.topics[2])[0]
      );

      return buyers;
    },
    refetchInterval: 1000,
    refetchIntervalInBackground: true,
    enabled: isAddress(ca),
  });

  const buyers = [...(prevBuyers || []), ...(newBuyers || [])].filter(
    (addr: any) =>
      whitelists.findIndex((k) => k.toLowerCase() === addr.toLowerCase()) === -1
  );

  return buyers.filter(
    (addr: any, i: number) =>
      buyers.findIndex((k) => k.toLowerCase() === addr.toLowerCase()) === i
  );
};

export default useTokenBuyers;
