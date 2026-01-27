export const formatPrivateKey = (addr: string) => {
  return (addr.slice(0, 2) === "0x" ? addr : `0x${addr}`) as `0x${string}`;
};
