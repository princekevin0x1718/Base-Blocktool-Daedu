import axios from "axios";
import { keccak256, stringToBytes } from "viem";
import { privateKeyToAccount } from "viem/accounts";

const FLASHBOTS_ENDPOINT = "https://relay.flashbots.net";
const BUILDER_LIST_URL =
  "https://raw.githubusercontent.com/flashbots/dowg/main/builder-registrations.json";

const BUNDLE_AUTH_SIGNER =
  "0x92df8099324f2647b74378b524a0d84b29b7e2cadf15a01b1ca6d41de74378f0";

interface BuilderInfo {
  name: string;
  rpc: string;
  "supported-apis": string[];
}

export const sendBundle = async (
  txs: `0x${string}`[],
  blockNumber: `0x${string}`
) => {
  const builderList = await axios.get(BUILDER_LIST_URL);
  const builders = builderList.data.map((builder: BuilderInfo) => builder.name);

  return await sendRequest("eth_sendBundle", [
    {
      txs,
      blockNumber,
      builders,
    },
  ]);
};

export const callBundle = async (
  txs: `0x${string}`[],
  blockNumber: `0x${string}`
) => {
  return await sendRequest("eth_callBundle", [
    {
      txs,
      blockNumber,
      stateBlockNumber: "latest",
    },
  ]);
};

async function sendRequest(method: string, params: any) {
  const authSigner = privateKeyToAccount(BUNDLE_AUTH_SIGNER);

  const payload = {
    jsonrpc: "2.0",
    id: 0,
    method,
    params,
  };

  const signature =
    authSigner.address +
    ":" +
    (await authSigner.signMessage({
      message: keccak256(stringToBytes(JSON.stringify(payload))),
    }));
  const response = await axios.post(FLASHBOTS_ENDPOINT, payload, {
    headers: {
      "X-Flashbots-Signature": signature,
    },
  });
  if ("error" in response.data) {
    return { error: response.data.error.message };
  }
  return response.data.result;
}
