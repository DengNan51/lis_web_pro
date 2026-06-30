export const A4_PORTRAIT_CANVAS_SIZE = {
  width: 2100,
  height: 2970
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
