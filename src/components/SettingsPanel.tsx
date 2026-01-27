import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  Field,
  Label,
} from "@headlessui/react"
import React from "react"
import InputGroup from "./InputGroup"
import {
  ChevronDoubleDownIcon,
  ChevronDoubleUpIcon,
  EyeIcon,
} from "@heroicons/react/24/outline"
import useSettings from "../hooks/useSettings"

interface SettingsPanelProps {
  open: boolean
  onClose: () => void
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ open, onClose }) => {
  const {
    showLimit,
    autoSiphonLimit,
    siphonAmountLower,
    siphonAmountUpper,
    setShowLimit,
    setAutoSiphonLimit,
    setSiphonAmountLower,
    setSiphonAmountUpper,
  } = useSettings()

  return (
    <Dialog
      open={open}
      as="div"
      className="relative z-10 focus:outline-none"
      onClose={onClose}
    >
      <DialogBackdrop className="fixed inset-0 bg-black/30" />
      <div className="fixed inset-0 z-10 w-screen h-screen overflow-y-auto">
        <div className="flex h-full">
          <DialogPanel
            transition
            className="w-full max-w-lg rounded-xl bg-[#0b1217] backdrop-blur-2xl duration-300 ease-out data-closed:transform-[scale(95%)] data-closed:opacity-0"
          >
            <header className="bg-[#142028] h-[64px] shadow-sm">
              <div className="container flex justify-between items-center h-full px-4">
                <button className="text-lg font-semibold" onClick={onClose}>
                  HopeX
                </button>
              </div>
            </header>
            <div className="flex flex-col w-full h-[calc(100%-64px)]">
              <div className="p-4">
                <Field>
                  <Label className="text-sm font-semibold">Show Limit</Label>
                  <InputGroup
                    value={showLimit}
                    setValue={setShowLimit}
                    icon={
                      <EyeIcon className="size-4 stroke-[#cacedb] transition-all" />
                    }
                    placeholder="ID"
                    className="mt-2"
                  />
                </Field>
                <Field className="mt-3">
                  <Label className="text-sm font-semibold">
                    Auto Siphon Limit (ETH)
                  </Label>
                  <InputGroup
                    value={autoSiphonLimit}
                    setValue={setAutoSiphonLimit}
                    icon={
                      <EyeIcon className="size-4 stroke-[#cacedb] transition-all" />
                    }
                    placeholder="ID"
                    className="mt-2"
                  />
                </Field>
                <Field className="mt-3">
                  <Label className="text-sm font-semibold">Siphon Amount</Label>
                  <div className="flex items-center mt-2 space-x-2">
                    <InputGroup
                      value={siphonAmountLower}
                      setValue={setSiphonAmountLower}
                      icon={
                        <ChevronDoubleDownIcon className="size-4 stroke-[#cacedb] transition-all" />
                      }
                      placeholder="ID"
                    />
                    <InputGroup
                      value={siphonAmountUpper}
                      setValue={setSiphonAmountUpper}
                      icon={
                        <ChevronDoubleUpIcon className="size-4 stroke-[#cacedb] transition-all" />
                      }
                      placeholder="ID"
                    />
                  </div>
                </Field>
              </div>
            </div>
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  )
}

export default SettingsPanel
