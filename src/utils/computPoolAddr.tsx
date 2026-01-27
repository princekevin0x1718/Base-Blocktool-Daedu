import { encodePacked, getContractAddress, keccak256 } from "viem";

const computePoolAddr = ({
  factoryAddress,
  tokenA,
  tokenB,
  initCodeHashManualOverride,
}: {
  factoryAddress: `0x${string}`;
  tokenA: `0x${string}`;
  tokenB: `0x${string}`;
  initCodeHashManualOverride: `0x${string}`;
}): string => {
  const [token0, token1] =
    tokenA.toLowerCase() < tokenB.toLowerCase()
      ? [tokenA, tokenB]
      : [tokenB, tokenA];
  return getContractAddress({
    from: factoryAddress,
    bytecodeHash: initCodeHashManualOverride,
    opcode: "CREATE2",
    salt: keccak256(encodePacked(["address", "address"], [token0, token1])),
  });
};

export default computePoolAddr;
