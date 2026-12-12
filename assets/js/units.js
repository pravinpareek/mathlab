export const bitsPerByte = 8;
export const megasPerGiga = 1000;

// A factor for one length unit must be applied once per dimension.
export function convertUnits(value, factor, power = 1) {
  return value * factor ** power;
}

export function transferSeconds(fileGB, rateMbitPerSecond) {
  if (!Number.isFinite(fileGB) || fileGB < 0 || !Number.isFinite(rateMbitPerSecond) || rateMbitPerSecond <= 0) {
    throw new RangeError("Transfer time requires a nonnegative file size and a positive finite throughput.");
  }
  const sizeMbit = convertUnits(fileGB, megasPerGiga) * bitsPerByte;
  return sizeMbit / rateMbitPerSecond;
}
