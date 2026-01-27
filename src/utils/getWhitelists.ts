import { commonList, whitelists } from "../constants"

const getWhitelists = (onlyCustom?: boolean) => {
  let customWL: any = []
  try {
    const wl = localStorage.getItem("whitelists")
    customWL = JSON.parse(wl ?? "")
    customWL = customWL.filter(
      (item: any, i: number) =>
        customWL.findIndex(
          (k: any) => k.toLowerCase() === item.toLowerCase()
        ) === i
    )
  } catch (err) {}
  return [...(onlyCustom ? [] : [...whitelists, ...commonList]), ...customWL]
}

export default getWhitelists
