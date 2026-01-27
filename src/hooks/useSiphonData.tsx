import React from "react"

interface SiphonDataType {
  ca: string
  setCA: (pk: string) => void
}

export const SiphonDataContext = React.createContext<SiphonDataType>({
  ca: "",
  setCA: () => {},
})

export default function useSiphonData() {
  return React.useContext(SiphonDataContext)
}

export const SiphonDataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [ca, setCA] = React.useState("")

  return (
    <SiphonDataContext.Provider
      value={{
        ca,
        setCA,
      }}
    >
      {children}
    </SiphonDataContext.Provider>
  )
}
