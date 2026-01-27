import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react"
import { XMarkIcon } from "@heroicons/react/16/solid"
import React from "react"
import InputGroup from "./InputGroup"
import {
  AdjustmentsHorizontalIcon,
  ClockIcon,
  KeyIcon,
} from "@heroicons/react/24/outline"
import useBotData from "../hooks/useBotData"

interface BotModalProps {
  open: boolean
  setOpen: any
}

const BotModal: React.FC<BotModalProps> = ({ open, setOpen }) => {
  const {
    pk,
    time,
    count,
    timerId,
    whitelists,
    setPk,
    setTime,
    setCount,
    runBot,
    stopBot,
  } = useBotData()

  const copyWL = () => {
    navigator.clipboard.writeText(whitelists.join("\n"))
  }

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
              Setup Bot
            </DialogTitle>
            <InputGroup
              value={pk}
              setValue={setPk}
              placeholder="Private Key"
              icon={<KeyIcon className="size-4 stroke-[#cacedb]" />}
              className="mt-4"
            />
            <InputGroup
              value={time}
              setValue={setTime}
              placeholder="Frequency (in seconds)"
              icon={<ClockIcon className="size-4 stroke-[#cacedb]" />}
              className="mt-4"
            />
            <InputGroup
              value={count}
              setValue={setCount}
              placeholder="Bot Count"
              icon={
                <AdjustmentsHorizontalIcon className="size-4 stroke-[#cacedb]" />
              }
              className="mt-4"
            />
            <div className="flex items-center justify-end space-x-2">
              <button
                onClick={copyWL}
                className="flex justify-center font-semibold data-[loading=true]:bg-transparent border bg-blue-600 border-blue-600 hover:brightness-95 transition-all rounded-full py-1.5 w-28 mt-6"
              >
                Copy WL
              </button>
              {timerId > 0 && (
                <button
                  onClick={stopBot}
                  className="flex justify-center font-semibold data-[loading=true]:bg-transparent border bg-blue-600 border-blue-600 hover:brightness-95 transition-all rounded-full py-1.5 w-28 mt-6"
                >
                  Stop
                </button>
              )}
              <button
                onClick={runBot}
                className="flex justify-center font-semibold data-[loading=true]:bg-transparent border bg-blue-600 border-blue-600 hover:brightness-95 transition-all rounded-full py-1.5 w-28 mt-6"
              >
                Run
              </button>
            </div>
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  )
}

export default BotModal
