export function isPropertyMp4(file: Buffer) {
  const boxes = new Set<string>();
  let offset = 0;
  while (offset + 8 <= file.length) {
    const length = file.readUInt32BE(offset);
    const type = file.toString("ascii", offset + 4, offset + 8);
    if ((offset === 0 && (type !== "ftyp" || length < 16)) || length < 8 || offset + length > file.length) return false;
    if ((type === "moov" || type === "mdat") && length === 8) return false;
    boxes.add(type);
    offset += length;
  }
  return offset === file.length && boxes.has("ftyp") && boxes.has("moov") && boxes.has("mdat");
}
