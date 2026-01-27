import React, { useState } from "react"

interface SettingsType {
  showLimit: string
  autoSiphonLimit: string
  siphonAmountLower: string
  siphonAmountUpper: string
  setShowLimit: (value: string) => void
  setAutoSiphonLimit: (value: string) => void
  setSiphonAmountLower: (value: string) => void
  setSiphonAmountUpper: (value: string) => void
}

export const SettingsContext = React.createContext<SettingsType>({
  showLimit: "100",
  autoSiphonLimit: "0.1",
  siphonAmountLower: "100",
  siphonAmountUpper: "100",
  setShowLimit: () => {},
  setAutoSiphonLimit: () => {},
  setSiphonAmountLower: () => {},
  setSiphonAmountUpper: () => {},
})

export default function useSettings() {
  return React.useContext(SettingsContext)
}

export const SettingsProvider: React.FC<{
  children: React.ReactNode
}> = ({ children }) => {
  const [showLimit, setShowLimit] = useState("0")
  const [autoSiphonLimit, setAutoSiphonLimit] = useState("0.1")
  const [siphonAmountLower, setSiphonAmountLower] = useState("0")
  const [siphonAmountUpper, setSiphonAmountUpper] = useState("200")

  return (
    <SettingsContext.Provider
      value={{
        showLimit,
        autoSiphonLimit,
        siphonAmountLower,
        siphonAmountUpper,
        setAutoSiphonLimit,
        setShowLimit,
        setSiphonAmountLower,
        setSiphonAmountUpper,
      }}
    >
      {children}
    </SettingsContext.Provider>
  )
}
