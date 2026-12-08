import { limit, parseProject, type Asset } from "./project";
const max = 15 * 1024 * 1024;
function info(data: Uint8Array) {
  if (data.byteLength < 26) throw Error("Arquivo de imagem incompleto.");
  const v = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const tag = (at: number, n: number) =>
    String.fromCharCode(...data.subarray(at, at + n));
  if (
    v.getUint32(0) === 0x89504e47 &&
    v.getUint32(4) === 0x0d0a1a0a &&
    tag(12, 4) === "IHDR"
  )
    return ["image/png", v.getUint32(16), v.getUint32(20)] as const;
  if (tag(0, 4) === "RIFF" && tag(8, 4) === "WEBP") {
    const kind = tag(12, 4);
    if ((kind === "VP8X" || kind === "VP8 ") && data.length < 30)
      throw Error("Cabeçalho WebP incompleto.");
    if (kind === "VP8X")
      return [
        "image/webp",
        1 + (v.getUint16(24, true) | (data[26] << 16)),
        1 + (v.getUint16(27, true) | (data[29] << 16)),
      ] as const;
    if (kind === "VP8L") {
      const bits = v.getUint32(21, true);
      return [
        "image/webp",
        1 + (bits & 16383),
        1 + ((bits >>> 14) & 16383),
      ] as const;
    }
    if (kind === "VP8 ")
      return [
        "image/webp",
        v.getUint16(26, true) & 16383,
        v.getUint16(28, true) & 16383,
      ] as const;
  }
  if (v.getUint16(0) === 0xffd8) {
    let i = 2;
    while (i + 9 < data.length && data[i] === 255) {
      while (data[i] === 255) i++;
      if (i + 3 > data.length) throw Error("Cabeçalho JPEG incompleto.");
      const marker = data[i++];
      const length = v.getUint16(i);
      if (length < 2 || i + length > data.length)
        throw Error("Segmento JPEG incompleto.");
      if (
        [
          192, 193, 194, 195, 197, 198, 199, 201, 202, 203, 205, 206, 207,
        ].includes(marker)
      ) {
        if (length < 8) throw Error("Dimensões JPEG incompletas.");
        return ["image/jpeg", v.getUint16(i + 5), v.getUint16(i + 3)] as const;
      }
      i += length;
    }
  }
  throw Error("Formato de imagem inválido. Use JPEG, PNG ou WebP.");
}
export function dataBlob(a: Asset) {
  const prefix = "data:" + a.mimeType + ";base64,";
  if (!a.dataUrl.startsWith(prefix))
    throw Error("Tipo declarado da imagem incompatível.");
  const payload = a.dataUrl.slice(prefix.length);
  if (
    !payload ||
    payload.length > Math.ceil(max / 3) * 4 ||
    payload.length % 4 ||
    /[^A-Za-z0-9+/=]/.test(payload)
  )
    throw Error("Imagem base64 inválida.");
  let binary;
  try {
    binary = atob(payload);
  } catch {
    throw Error("Imagem base64 inválida.");
  }
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  const [mime, w, h] = info(bytes);
  if (mime !== a.mimeType || w !== a.width || h !== a.height)
    throw Error("Conteúdo ou dimensões da imagem incompatíveis.");
  return new Blob([bytes], { type: mime });
}
export function readData(blob: Blob): Promise<string> {
  return new Promise((ok, fail) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = () => fail(Error("Falha ao ler imagem."));
    r.readAsDataURL(blob);
  });
}
export async function importFile(file: File) {
  if (file.size > limit) throw Error("Backup maior que 30 MiB.");
  let raw;
  try {
    raw = JSON.parse(await file.text());
  } catch {
    throw Error("JSON inválido.");
  }
  const p = parseProject(raw);
  for (const a of p.assets) {
    const bitmap = await createImageBitmap(dataBlob(a));
    try {
      if (bitmap.width !== a.width || bitmap.height !== a.height)
        throw Error("Dimensões incompatíveis.");
    } finally {
      bitmap.close();
    }
  }
  return p;
}
export async function photo(file: File): Promise<Asset> {
  if (file.size > max) throw Error("O limite por foto é 15 MiB.");
  const [mime, w, h] = info(new Uint8Array(await file.arrayBuffer()));
  if (!w || !h || w * h > 24000000)
    throw Error("A imagem excede 24 megapixels ou tem dimensões inválidas.");
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas
      .getContext("2d")!
      .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    let dataUrl = canvas.toDataURL("image/webp", 0.82);
    if (!dataUrl.startsWith("data:image/webp;"))
      dataUrl = canvas.toDataURL(
        mime === "image/jpeg" ? "image/jpeg" : "image/png",
        0.85,
      );
    return {
      id: crypto.randomUUID(),
      width: canvas.width,
      height: canvas.height,
      mimeType: dataUrl.slice(5, dataUrl.indexOf(";")) as Asset["mimeType"],
      dataUrl,
    };
  } finally {
    bitmap.close();
  }
}
