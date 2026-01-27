import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import { XMarkIcon } from "@heroicons/react/16/solid";
import { ArrowTopRightOnSquareIcon } from "@heroicons/react/24/outline";
import React from "react";
import { Address, formatEther, Hex } from "viem";
import useTokenIncome from "../hooks/useTokenIncome";
import Spinner from "./Spinner";

interface BuyerDetailModalProps {
  open: boolean;
  setOpen: any;
  ca: Address;
  pair: Address;
  deployerPK: Hex;
  startBlock: number;
}

const BuyerDetailModal: React.FC<BuyerDetailModalProps> = ({
  open,
  setOpen,
  ca,
  pair,
  deployerPK,
  startBlock,
}) => {
  const totalIncome = useTokenIncome({
    ca: ca as Address,
    pair: pair as Address,
    startBlock: startBlock ?? 0,
    deployerPK: deployerPK,
    enabled: open,
  });

  return (
    <Dialog
      open={open}
      as="div"
      className="relative z-10 focus:outline-none"
      onClose={() => setOpen(false)}
    >
      <DialogBackdrop className="fixed inset-0 bg-black/30" />
      <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <DialogPanel
            transition
            className="w-full max-w-md rounded-xl bg-[#142028] py-4 px-8 duration-300 ease-out data-[closed]:transform-[scale(95%)] data-[closed]:opacity-0"
          >
            <div className="flex justify-end">
              <button
                className="p-1 bg-[#23323c] rounded-full hover:brightness-95 transition-all -mr-4"
                onClick={() => setOpen(false)}
              >
                <XMarkIcon className="size-5 fill-[#818ea3]" />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <DialogTitle
                as="h3"
                className="text-xl font-medium text-white mr-2"
              >
                Income
              </DialogTitle>
              <span
                className={`font-bold ${(totalIncome?.income ?? 0) > 0 ? "text-green-400" : "text-red-400"}`}
              >
                {totalIncome?.income?.toFixed(4)}
              </span>
            </div>
            {totalIncome?.swaps?.length > 0 ? (
              <div className="flex flex-col space-y-1 mt-2 max-h-[400px] overflow-y-auto pr-2 -mr-2">
                {totalIncome?.swaps?.map((item: any) => (
                  <div
                    key={`${item.txHash}-${item.logIndex}`}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="w-24">
                      <a
                        href={`https://bscscan.com/token/${ca}?a=${item.from}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {item.from.slice(0, 4)}...{item.from.slice(-4)}
                      </a>
                    </span>
                    <span
                      className={`w-20 ${BigInt(item.amount0In) > BigInt(item.amount0Out) ? "text-green-400" : "text-red-400"}`}
                    >
                      {Math.abs(
                        Number(
                          formatEther(
                            BigInt(item.amount0In) - BigInt(item.amount0Out)
                          )
                        )
                      ).toFixed(4)}
                    </span>
                    <span>
                      <a
                        href={`https://bscscan.com/tx/${item.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ArrowTopRightOnSquareIcon className="size-4" />
                      </a>
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <Spinner className="fill-white size-8 mx-auto my-4" />
            )}
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
};

export default BuyerDetailModal;
