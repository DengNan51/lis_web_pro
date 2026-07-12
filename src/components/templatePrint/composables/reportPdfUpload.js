import { jsPDF } from "jspdf";
import { composeTopHalfA4Images } from "./printBookletLayout.js";
import { shouldUseBookletLayout } from "./printMode.js";

const A4_PAGE_WIDTH_MM = 210;
const A4_PAGE_HEIGHT_MM = 297;

export const convertToJPEG = (base64PNG, quality = 0.75) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = reject;
    img.src = base64PNG.startsWith("data:") ? base64PNG : `data:image/png;base64,${base64PNG}`;
  });

const loadImage = (base64Image) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = base64Image.startsWith("data:") ? base64Image : `data:image/png;base64,${base64Image}`;
  });

const getPdfPageSize = (imgWidth, imgHeight) => {
  const aspectRatio = imgWidth / imgHeight;
  let pdfWidth = A4_PAGE_WIDTH_MM;
  let pdfHeight = pdfWidth / aspectRatio;

  if (pdfHeight > A4_PAGE_HEIGHT_MM) {
    pdfHeight = A4_PAGE_HEIGHT_MM;
    pdfWidth = pdfHeight * aspectRatio;
  }

  return {
    width: pdfWidth,
    height: pdfHeight
  };
};

export const convertImagesToPDF = async (base64Images = []) => {
  const normalizedImages = Array.isArray(base64Images)
    ? base64Images.filter(Boolean)
    : [];

  if (normalizedImages.length === 0) {
    throw new Error("没有可转换的图片内容");
  }

  const imageEntries = await Promise.all(normalizedImages.map(async (base64Image) => {
    const img = await loadImage(base64Image);
    const jpegDataUrl = await convertToJPEG(base64Image, 0.75);

    return {
      jpegBase64Data: jpegDataUrl.replace(/^data:image\/\w+;base64,/, ""),
      pageSize: getPdfPageSize(img.width, img.height)
    };
  }));

  const firstPage = imageEntries[0];
  const pdf = new jsPDF({
    orientation: firstPage.pageSize.width > firstPage.pageSize.height ? "landscape" : "portrait",
    unit: "mm",
    format: [firstPage.pageSize.width, firstPage.pageSize.height]
  });

  imageEntries.forEach((entry, index) => {
    if (index > 0) {
      pdf.addPage([entry.pageSize.width, entry.pageSize.height], entry.pageSize.width > entry.pageSize.height ? "landscape" : "portrait");
    }

    pdf.addImage(
      entry.jpegBase64Data,
      "JPEG",
      0,
      0,
      entry.pageSize.width,
      entry.pageSize.height,
      undefined,
      "FAST"
    );
  });

  return pdf.output("datauristring").split(",")[1];
};

export const buildUploadReportParams = async (canvasInstanceMap, options = {}) => {
  const { convertImagesToPDF: convertImagesToPDFImpl = convertImagesToPDF } = options;
  const uploadPromises = [];

  for (const id in canvasInstanceMap) {
    const { instance, printOption } = canvasInstanceMap[id] || {};

    if (!instance) {
      continue;
    }

    const promise = (async () => {
      try {
        const command = instance.command;
        const canvasOptions = command.getOptions();
        const printPixelRatio = canvasOptions.printPixelRatio || 3;
        const imageResult = await command.getImage({
          pixelRatio: printPixelRatio,
          mode: "print"
        });
        const base64Images = Array.isArray(imageResult)
          ? imageResult.filter(Boolean)
          : [imageResult].filter(Boolean);

        if (base64Images.length === 0) {
          return null;
        }

        const reportImages = shouldUseBookletLayout(canvasOptions, printOption)
          ? await composeTopHalfA4Images(base64Images)
          : base64Images;
        const pdfBase64 = await convertImagesToPDFImpl(reportImages);
        return {
          id,
          content: pdfBase64
        };
      } catch (error) {
        console.error(`获取 id ${id} 的图片失败:`, error);
        return null;
      }
    })();

    uploadPromises.push(promise);
  }

  const results = await Promise.all(uploadPromises);
  return results.filter((item) => item !== null);
};
