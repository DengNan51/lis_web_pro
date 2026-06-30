export const A4_PORTRAIT_CANVAS_SIZE = {
  width: 2100,
  height: 2970
};

export const isHorizontalPrint = (options = {}) => {
  return options?.paperDirection === 'horizontal';
};

export function getTopHalfA4ImagePlacement({ imageWidth, imageHeight }) {
  const pageWidth = A4_PORTRAIT_CANVAS_SIZE.width;
  const pageHeight = A4_PORTRAIT_CANVAS_SIZE.height;
  const areaWidth = pageWidth;
  const areaHeight = pageHeight / 2;
  const ratio = Math.min(areaWidth / imageWidth, areaHeight / imageHeight);
  const drawWidth = imageWidth * ratio;
  const drawHeight = imageHeight * ratio;

  return {
    pageWidth,
    pageHeight,
    areaWidth,
    areaHeight,
    imageWidth,
    imageHeight,
    drawWidth,
    drawHeight,
    drawX: (areaWidth - drawWidth) / 2,
    drawY: 0
  };
}

export const loadPrintImage = (base64) => {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('print image load failed'));
    image.src = base64;
  });
};

export const composeTopHalfA4Image = async (base64) => {
  const image = await loadPrintImage(base64);
  const imageWidth = image.naturalWidth || image.width;
  const imageHeight = image.naturalHeight || image.height;
  const placement = getTopHalfA4ImagePlacement({ imageWidth, imageHeight });
  const canvas = document.createElement('canvas');
  canvas.width = placement.pageWidth;
  canvas.height = placement.pageHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('print compose canvas context unavailable');
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, placement.pageWidth, placement.pageHeight);
  ctx.drawImage(image, placement.drawX, placement.drawY, placement.drawWidth, placement.drawHeight);

  console.log('[print-compose] top-half', placement);

  return canvas.toDataURL('image/png');
};

export const composeTopHalfA4Images = async (base64List = []) => {
  return Promise.all(base64List.map((base64) => composeTopHalfA4Image(base64)));
};
