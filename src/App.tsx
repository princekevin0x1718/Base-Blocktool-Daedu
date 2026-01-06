import {
  CheckIcon,
  MagnifyingGlassIcon,
  MinusIcon,
} from "@heroicons/react/16/solid";
import { CircleStackIcon, CodeBracketIcon, KeyIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import InputGroup from "./components/InputGroup";
import Spinner from "./components/Spinner";
import { useQuery } from "@tanstack/react-query";
import {
  createWalletClient,
  decodeAbiParameters,
  encodeFunctionData,
  formatUnits,
  http,
  isAddress,
  parseAbiItem,
  parseUnits,
  toHex,
} from "viem";
import {
  useBlockNumber,
  usePublicClient,
  useReadContract,
  useWatchBlocks,
} from "wagmi";
import computePoolAddr from "./utils/computPoolAddr";
import {
  commonList,
  MULTICALL_ADDR,
  RPC_URL,
  UNISWAP_FACTORY_ADDR,
  UNISWAP_INIT_CODE_HASH,
  WETH_ADDR,
  whitelists,
} from "./constants";
import { privateKeyToAccount, privateKeyToAddress } from "viem/accounts";
import { formatPrivateKey } from "./utils/formatPrivateKey";
import balancerAbi from "./abi/balancerAbi";
import uniswapV2PairAbi from "./abi/uniswapV2PairAbi";
import { getAmountOut } from "./utils/getAmountOut";
import { base } from "viem/chains";
import toast from "react-hot-toast";
import WhitelistModal from "./components/WhitelistModal";
import { callBundle } from "./utils/bundle";
import BotModal from "./components/BotModal";
import useBotData from "./hooks/useBotData";
import useSiphonData from "./hooks/useSiphonData";
import Hammer from "./svgs/Hammer";
import List from "./svgs/List";
import Bot from "./svgs/Bot";
import { AdjustmentsHorizontalIcon } from "@heroicons/react/24/outline";
import SettingsPanel from "./components/SettingsPanel";
import useSettings from "./hooks/useSettings";

function App() {
  const { ca, setCA } = useSiphonData();
  const [deployerPK, setDeployerPK] = useState("");
  const [multicallAddr, setMulticallAddr] = useState(MULTICALL_ADDR);
  const [selected, setSelected] = useState<boolean[]>([]);
  const publicClient = usePublicClient();
  const [siphoning, setSiphoning] = useState(false);
  const [hide, setHide] = useState(true);
  const [zero, setZero] = useState(true);
  const [whitelistModalShow, setWhitelistModalShow] = useState(false);
  const [botModalShow, setBotModalShow] = useState(false);
  const [settingsModalShow, setSettingsModalShow] = useState(false);
  const [auto, setAuto] = useState(false);
  const [bundle, _] = useState(false);
  const [fromBlock, setFromBlock] = useState("");
  const { timerId, whitelists: botWhitelists } = useBotData();
  const { autoSiphonLimit, siphonAmountLower, siphonAmountUpper, showLimit } =
    useSettings();

  const { data: blockNumber } = useBlockNumber();

  const pairAddr = isAddress(ca)
    ? computePoolAddr({
        factoryAddress: UNISWAP_FACTORY_ADDR,
        tokenA: WETH_ADDR,
        tokenB: ca as `0x${string}`,
        initCodeHashManualOverride: UNISWAP_INIT_CODE_HASH,
      })
    : undefined;

  const { data: buyers } = useQuery({
    queryKey: ["buyers", ca, deployerPK],
    queryFn: async () => {
      if (publicClient && ca && deployerPK && pairAddr) {
        let customWL = [];
        try {
          const wl = localStorage.getItem("whitelists");
          customWL = JSON.parse(wl ?? "");
        } catch (err) {}
        const deployer = privateKeyToAddress(formatPrivateKey(deployerPK));
        const estimatedBuyers = (
          await publicClient.getLogs({
            event: parseAbiItem(
              "event Transfer(address indexed from, address indexed to, uint256 value)"
            ),
            address: ca as `0x${string}`,
            fromBlock:
              (fromBlock.length && !Number.isNaN(fromBlock)
                ? BigInt(fromBlock)
                : (blockNumber ?? 47780826n)) - 1000n,
          })
        )
          .map(
            (log) =>
              decodeAbiParameters([{ type: "address" }], log.topics[2])[0]
          )
          .filter(
            (addr) =>
              [
                ...whitelists,
                ...commonList,
                ...customWL,
                ...botWhitelists,
                ca,
                pairAddr,
                deployer,
              ].findIndex(
                (item) => addr.toLowerCase() === item.toLowerCase()
              ) === -1
          );

        const buyers = estimatedBuyers.filter(
          (item, i) =>
            estimatedBuyers.findIndex(
              (k) => k.toLowerCase() === item.toLowerCase()
            ) === i
        );

        return buyers;
      }
      return [];
    },
    refetchInterval: 1000,
    refetchIntervalInBackground: true,
    enabled: isAddress(ca) && Boolean(publicClient) && Boolean(deployerPK),
  });

  console.log(buyers);

  useWatchBlocks({
    onBlock: async (block) => {
      console.log(block.number);
      if (ca && deployerPK && auto) {
        // await refetch()
        await onSiphon();
      }
    },
  });

  const { data: balances, refetch } = useReadContract({
    abi: balancerAbi,
    address: MULTICALL_ADDR,
    functionName: "getBalances",
    args: [ca as `0x${string}`, buyers ?? []],
    query: {
      refetchInterval: 1000,
      refetchIntervalInBackground: true,
      enabled: isAddress(ca),
    },
  });

  console.log(balances);

  const { data: reserves } = useReadContract({
    abi: uniswapV2PairAbi,
    address: pairAddr as `0x${string}`,
    functionName: "getReserves",
    query: {
      select: ([_reserve0, _reserve1]) => [
        ca.toLowerCase() < WETH_ADDR.toLowerCase() ? _reserve0 : _reserve1,
        ca.toLowerCase() < WETH_ADDR.toLowerCase() ? _reserve1 : _reserve0,
      ],
      enabled: Boolean(pairAddr),
      refetchInterval: 1000,
      refetchIntervalInBackground: true,
    },
  });

  const onCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Address copied to clipboard");
    window.open(`https://basescan.org/address/${text}`, "_blank");
  };

  const onSiphon = async () => {
    try {
      const siphons = buyers?.filter(
        (_, index) =>
          ((auto &&
            getAmountOut({
              amountIn: balances?.[index] ?? 0n,
              reserveIn: reserves?.[0] ?? 0n,
              reserveOut: reserves?.[1] ?? 0n,
            }) > parseUnits(autoSiphonLimit ?? "0.1", 18)) ||
            selected[index]) &&
          (balances?.[index] ?? 0n) >
            parseUnits((Number(showLimit) || 100).toString(), 9)
      );
      console.log(siphons);
      if (ca && siphons && siphons.length > 0) {
        setSiphoning(true);

        const walletClient = createWalletClient({
          chain: base,
          transport: http(RPC_URL),
          account: privateKeyToAccount(formatPrivateKey(deployerPK)),
        });

        if (!bundle) {
          const { request } = await publicClient.simulateContract({
            account: walletClient.account,
            abi: [
              parseAbiItem(
                "function multicall(address, address[], uint256, uint256)"
              ),
            ],
            address: (multicallAddr || MULTICALL_ADDR) as `0x${string}`,
            functionName: "multicall",
            args: [
              ca as `0x${string}`,
              siphons,
              zero
                ? 0n
                : BigInt(
                    Math.floor(
                      Math.random() *
                        ((Number(siphonAmountUpper) || 200) -
                          (Number(siphonAmountLower) || 0)) +
                        (Number(siphonAmountLower) || 0)
                    )
                  ),
              9n,
            ],
            gas: 5000000n,
          });

          const hash = await walletClient.writeContract(request);
          await publicClient.waitForTransactionReceipt({ hash });
          console.log(hash);
          toast.success("Siphoned successfully");
          await refetch();
        } else {
          const siphonTxReq = await walletClient.prepareTransactionRequest({
            data: encodeFunctionData({
              abi: [
                parseAbiItem(
                  "function multicall(address, address[], uint256, uint256)"
                ),
              ],
              functionName: "multicall",
              args: [
                ca as `0x${string}`,
                siphons,
                zero
                  ? 0n
                  : BigInt(
                      Math.floor(
                        Math.random() *
                          ((Number(siphonAmountUpper) || 200) -
                            (Number(siphonAmountLower) || 0)) +
                          (Number(siphonAmountLower) || 0)
                      )
                    ),
                9n,
              ],
            }),
            to: (multicallAddr || MULTICALL_ADDR) as `0x${string}`,
            gas: 50000000n,
          });
          const serializedSiphonTxReq =
            await walletClient.signTransaction(siphonTxReq);

          const simulation = await callBundle(
            [serializedSiphonTxReq],
            toHex((blockNumber ?? 0n) + 2n)
          );

          console.log(simulation);
        }
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err?.shortMessage ?? "Failed to siphon");
    } finally {
      setSiphoning(false);
    }
  };

  const allSelected =
    selected.length > 0 &&
    selected.length === (buyers?.length ?? 0) &&
    selected.every((item) => item);

  return (
    <>
      <main className="container mt-4 ">
        <div className="py-4 px-6 rounded-sm shadow-sm bg-[#142028]">
          <InputGroup
            value={ca}
            setValue={setCA}
            placeholder="Contract Address"
            icon={<MagnifyingGlassIcon className="size-4 fill-[#cacedb]" />}
          />
          <InputGroup
            type="password"
            value={deployerPK}
            setValue={setDeployerPK}
            placeholder="Deployer Private Key"
            icon={<KeyIcon className="size-4 stroke-[#cacedb]" />}
            className="mt-4"
          />
          <InputGroup
            value={fromBlock}
            setValue={setFromBlock}
            placeholder="From Block Number"
            icon={<CircleStackIcon className="size-4 stroke-[#cacedb]" />}
            className="mt-4"
          />
          <InputGroup
            value={multicallAddr}
            setValue={setMulticallAddr}
            placeholder="Multicall Address"
            icon={<CodeBracketIcon className="size-4 stroke-[#cacedb]" />}
            className="mt-4"
          />
        </div>
        <div className="mt-4 pb-4 px-6 rounded-sm shadow-sm bg-[#142028]">
          <div className="flex items-center justify-between bg-[#142028] sticky py-4 top-0">
            <h2 className="text-lg font-semibold">Siphon List</h2>
            <div className="flex items-center">
              <span className="text-xs font-bold mr-4">
                Block: {blockNumber?.toString()}
              </span>
              <div className="flex items-center mr-4">
                <span className="text-xs font-bold mr-2">Zero</span>
                <div
                  className="group block size-5 rounded-md bg-[#23323c] p-0.5 transition-all ring-1 ring-white/15 ring-inset data-[checked=true]:bg-white cursor-pointer"
                  data-checked={zero}
                  onClick={() => {
                    setZero(!zero);
                  }}
                >
                  <CheckIcon className="opacity-0 size-4 fill-black group-data-[checked=true]:opacity-100 transition-all" />
                </div>
              </div>
              <div className="flex items-center mr-4">
                <span className="text-xs font-bold mr-2">Hide</span>
                <div
                  className="group block size-5 rounded-md bg-[#23323c] p-0.5 transition-all ring-1 ring-white/15 ring-inset data-[checked=true]:bg-white cursor-pointer"
                  data-checked={hide}
                  onClick={() => {
                    setHide(!hide);
                  }}
                >
                  <CheckIcon className="opacity-0 size-4 fill-black group-data-[checked=true]:opacity-100 transition-all" />
                </div>
              </div>
              {/* <div className="flex items-center mr-4">
                <span className="text-xs font-bold mr-2">Bundle</span>
                <div
                  className="group block size-5 rounded-md bg-[#23323c] p-0.5 transition-all ring-1 ring-white/15 ring-inset data-[checked=true]:bg-white cursor-pointer"
                  data-checked={bundle}
                  onClick={() => {
                    setBundle(!bundle);
                  }}
                >
                  <CheckIcon className="opacity-0 size-4 fill-black group-data-[checked=true]:opacity-100 transition-all" />
                </div>
              </div> */}
              <div className="flex items-center mr-4">
                <span className="text-xs font-bold mr-2">Auto</span>
                <div
                  className="group block size-5 rounded-md bg-[#23323c] p-0.5 transition-all ring-1 ring-white/15 ring-inset data-[checked=true]:bg-white cursor-pointer"
                  data-checked={auto}
                  onClick={() => {
                    setAuto(!auto);
                  }}
                >
                  <CheckIcon className="opacity-0 size-4 fill-black group-data-[checked=true]:opacity-100 transition-all" />
                </div>
              </div>
              <button
                className="group p-1.5 rounded-full border border-[#3a4956] hover:border-white transition-all mr-2"
                onClick={() => setSettingsModalShow(true)}
              >
                <AdjustmentsHorizontalIcon className="size-5 stroke-white/50 group-hover:stroke-white transition-all" />
              </button>
              <button
                onClick={onSiphon}
                data-loading={siphoning}
                className="flex justify-center font-semibold data-[loading=true]:bg-transparent border bg-blue-600 border-blue-600 hover:brightness-95 transition-all rounded-full p-2 mr-2"
              >
                {siphoning ? (
                  <Spinner className="fill-white size-5" />
                ) : (
                  <Hammer className="fill-white size-5" />
                )}
              </button>
              <button
                onClick={() => setWhitelistModalShow(true)}
                className="flex justify-center font-semibold data-[loading=true]:bg-transparent border bg-blue-600 border-blue-600 hover:brightness-95 transition-all rounded-full p-2 mr-2"
              >
                <List className="size-5" />
              </button>
              <button
                onClick={() => setBotModalShow(true)}
                className="flex justify-center font-semibold data-[loading=true]:bg-transparent border bg-blue-600 border-blue-600 hover:brightness-95 transition-all rounded-full p-2 mr-2"
              >
                {timerId > 0 ? (
                  <Spinner className="text-white" />
                ) : (
                  <Bot className="size-5" />
                )}
              </button>
            </div>
          </div>
          <div>
            <table className="table-auto w-full">
              <thead>
                <tr className="border-b border-[#25343f]">
                  <th className="text-left">No</th>
                  <th className="py-4">
                    <div
                      className="group block size-5 rounded-md bg-[#23323c] p-0.5 transition-all ring-1 ring-white/15 ring-inset data-[checked=true]:bg-white cursor-pointer"
                      data-checked={allSelected}
                      onClick={() => {
                        setSelected(() =>
                          new Array(buyers?.length ?? 0).fill(!allSelected)
                        );
                      }}
                    >
                      <CheckIcon className="opacity-0 size-4 fill-black group-data-[checked=true]:opacity-100 transition-all" />
                    </div>
                  </th>
                  <th className="text-left">Address</th>
                  <th className="text-left">Amount</th>
                  <th className="text-left">Worth</th>
                  <th className="text-left">Other</th>
                </tr>
              </thead>
              <tbody>
                {buyers
                  ?.map((buyer, index) => ({ buyer, index }))
                  ?.reverse()
                  ?.map(({ buyer, index }) => {
                    const amountOut =
                      balances && reserves
                        ? getAmountOut({
                            amountIn: balances[index],
                            reserveIn: reserves[0],
                            reserveOut: reserves[1],
                          })
                        : undefined;

                    const disabled =
                      (balances?.[index] ?? 0n) <=
                      parseUnits((Number(showLimit) || 100).toString(), 9);
                    return hide && disabled ? null : (
                      <tr
                        key={buyer}
                        className="text-sm border-b border-[#25343f] hover:bg-white/5 transition-all cursor-pointer"
                      >
                        <td>{index + 1}</td>
                        <td className="py-4">
                          <div
                            data-disabled={disabled}
                            className="group block size-5 rounded-md bg-[#23323c] p-0.5 transition-all ring-1 ring-white/15 ring-inset data-[checked=true]:bg-white cursor-pointer data-[disabled=true]:bg-white/30"
                            data-checked={Boolean(selected?.[index])}
                            onClick={() => {
                              if (!disabled)
                                setSelected((selected) => {
                                  const newSelected = [
                                    ...selected,
                                    ...new Array(buyers.length).fill(false),
                                  ].slice(0, buyers.length);
                                  return [
                                    ...newSelected.slice(0, index),
                                    !newSelected[index],
                                    ...newSelected.slice(index + 1),
                                  ];
                                });
                            }}
                          >
                            {disabled ? (
                              <MinusIcon className="size-4 fill-black group-data-[checked=true]:opacity-100 transition-all" />
                            ) : (
                              <CheckIcon className="opacity-0 size-4 fill-black group-data-[checked=true]:opacity-100 transition-all" />
                            )}
                          </div>
                        </td>
                        <td
                          onClick={() => onCopy(buyer)}
                        >{`${buyer.slice(0, 4)}...${buyer.slice(-4)}`}</td>
                        <td>
                          {balances && balances.length > index ? (
                            <span>{formatUnits(balances[index], 9)}</span>
                          ) : (
                            <Spinner className="fill-white size-3" />
                          )}
                        </td>
                        <td>
                          {amountOut !== undefined ? (
                            <span
                              className={
                                amountOut > parseUnits("0.5", 18)
                                  ? "text-red-400"
                                  : amountOut > parseUnits("0.2", 18)
                                    ? "text-pink-300"
                                    : amountOut > parseUnits("0.1", 18)
                                      ? "text-amber-300"
                                      : amountOut > parseUnits("0.05", 18)
                                        ? "text-yellow-100"
                                        : "text-white"
                              }
                            >
                              {formatUnits(amountOut, 18)}
                            </span>
                          ) : (
                            <Spinner className="fill-white size-3" />
                          )}
                        </td>
                        <td>
                          <input
                            type="text"
                            className="bg-transparent border border-dashed py-1 px-1.5 w-28 border-[#25343f]"
                          />
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      </main>
      <WhitelistModal
        open={whitelistModalShow}
        setOpen={setWhitelistModalShow}
      />
      <BotModal open={botModalShow} setOpen={setBotModalShow} />
      <SettingsPanel
        open={settingsModalShow}
        onClose={() => setSettingsModalShow(false)}
      />
    </>
  );
}

export default App;
