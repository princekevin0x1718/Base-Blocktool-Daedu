export const getAmountOut = ({
  amountIn,
  reserveIn,
  reserveOut,
}: {
  amountIn: bigint;
  reserveIn: bigint;
  reserveOut: bigint;
}) => {
  const amountInWithFee = amountIn * 997n;
  const numerator = amountInWithFee * reserveOut;
  const denominator = reserveIn * 1000n + amountInWithFee;
  return numerator / denominator;
};
