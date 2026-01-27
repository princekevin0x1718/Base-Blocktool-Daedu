import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import { XMarkIcon } from "@heroicons/react/16/solid";
import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import { isAddress } from "viem";

interface WhitelistModalProps {
  open: boolean;
  setOpen: any;
}

const WhitelistModal: React.FC<WhitelistModalProps> = ({ open, setOpen }) => {
  const [whitelist, setWhitelist] = useState("");

  const { data: currentWhitelist } = useQuery({
    queryKey: ["whitelists", open],
    queryFn: () => {
      try {
        const currentWL = localStorage.getItem("whitelists");
        return JSON.parse(currentWL ?? "");
      } catch (err) {
        return [];
      }
    },
  });

  const onAddWL = () => {
    const newList = whitelist.split("\n").filter((addr) => isAddress(addr));
    localStorage.setItem(
      "whitelists",
      JSON.stringify([...(currentWhitelist ?? []), ...newList])
    );
    setOpen(false);
  };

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
            <DialogTitle as="h3" className="text-xl font-medium text-white">
              Add Whitelist
            </DialogTitle>
            <textarea
              value={currentWhitelist?.join("\n")}
              placeholder="Whitelist"
              readOnly
              className="border rounded-xl py-2 pr-2.5 pl-2.5 text-sm bg-[#23323c] placeholder:text-[#3a4956] border-[#3a4956] transition-all w-full outline-none mt-2"
              rows={4}
            />
            <textarea
              value={whitelist}
              onChange={(e) => setWhitelist(e.target.value)}
              placeholder="New Whitelist"
              className="border rounded-xl py-2 pr-2.5 pl-2.5 text-sm bg-[#23323c] placeholder:text-[#3a4956] border-[#3a4956] transition-all w-full outline-none mt-2"
              rows={4}
            />
            <button
              onClick={onAddWL}
              className="flex justify-center font-semibold data-[loading=true]:bg-transparent border bg-blue-600 border-blue-600 hover:brightness-95 transition-all rounded-full py-1.5 w-28 mt-2 ml-auto"
            >
              Add
            </button>
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
};

export default WhitelistModal;
