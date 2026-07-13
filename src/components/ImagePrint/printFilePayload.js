export const arrayBufferToBase64 = (buffer) => {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";

  for (let index = 0; index < bytes.length; index += chunkSize) {
    const chunk = bytes.subarray(index, index + chunkSize);
    binary += String.fromCharCode(...chunk);
  }

  return btoa(binary);
};

export const fetchPdfAsBase64 = async (pdfUrl, fetchImpl = fetch) => {
  if (!pdfUrl) {
    throw new Error("没有可打印的文件");
  }

  const response = await fetchImpl(pdfUrl);
  if (response?.ok === false) {
    throw new Error(`加载 PDF 失败: ${response.status || "未知状态"}`);
  }

  const buffer = await response.arrayBuffer();
  return arrayBufferToBase64(buffer);
};

