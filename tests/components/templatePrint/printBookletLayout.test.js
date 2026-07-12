import test from "node:test";
import assert from "node:assert/strict";

import {
  getTopHalfA4ImagePlacement
} from "../../../src/components/templatePrint/composables/printBookletLayout.js";
import { usePrinter } from "../../../src/components/templatePrint/composables/usePrinter.js";

test("top-half A4 booklet layout keeps portrait page size and fits a landscape image into the upper half", () => {
  const placement = getTopHalfA4ImagePlacement({
    imageWidth: 2970,
    imageHeight: 2100
  });

  assert.deepEqual(placement, {
    pageWidth: 2100,
    pageHeight: 2970,
    areaWidth: 2100,
    areaHeight: 1485,
    imageWidth: 2970,
    imageHeight: 2100,
    drawWidth: 2100,
    drawHeight: 1484.8484848484848,
    drawX: 0,
    drawY: 0
  });
});

test("top-half A4 booklet layout centers narrower images horizontally", () => {
  const placement = getTopHalfA4ImagePlacement({
    imageWidth: 1000,
    imageHeight: 1000
  });

  assert.equal(placement.drawWidth, 1485);
  assert.equal(placement.drawHeight, 1485);
  assert.equal(placement.drawX, 307.5);
  assert.equal(placement.drawY, 0);
});

test("printer keeps native print for non-horizontal templates", async () => {
  const previousSetTimeout = globalThis.setTimeout;
  let afterPrintScheduled = false;
  const { executePrint } = usePrinter();
  let nativePrintCount = 0;

  globalThis.setTimeout = (callback) => {
    afterPrintScheduled = true;
    callback();
    return 1;
  };

  try {
    await executePrint({
      sampleA: {
        instance: {
          command: {
            getOptions: () => ({ paperDirection: "vertical" }),
            executePrint: () => {
              nativePrintCount += 1;
            }
          }
        }
      }
    });

    assert.equal(nativePrintCount, 1);
    assert.equal(afterPrintScheduled, true);
  } finally {
    globalThis.setTimeout = previousSetTimeout;
  }
});

test("printer composes horizontal template pages into portrait booklet images", async () => {
  const previousDocument = globalThis.document;
  const previousWindow = globalThis.window;
  const previousImage = globalThis.Image;
  const previousSetTimeout = globalThis.setTimeout;
  const timeoutCalls = [];
  const appendedIframes = [];
  const drawImageCalls = [];
  const fillRectCalls = [];
  const writtenHtml = [];
  let printed = false;
  let toDataUrlCount = 0;

  globalThis.setTimeout = (callback) => {
    timeoutCalls.push(callback);
    return timeoutCalls.length;
  };
  globalThis.window = {
    addEventListener: () => {}
  };
  globalThis.Image = class {
    set src(value) {
      this._src = value;
      this.naturalWidth = 2970;
      this.naturalHeight = 2100;
      this.width = 2970;
      this.height = 2100;
      this.onload?.();
    }
  };
  globalThis.document = {
    createElement: (tagName) => {
      if (tagName === "canvas") {
        return {
          width: 0,
          height: 0,
          getContext: () => ({
            set fillStyle(value) {
              this._fillStyle = value;
            },
            fillRect: (...args) => fillRectCalls.push(args),
            drawImage: (...args) => drawImageCalls.push(args)
          }),
          toDataURL: () => {
            toDataUrlCount += 1;
            return `composed-${toDataUrlCount}`;
          }
        };
      }

      if (tagName === "iframe") {
        const iframe = {
          style: {},
          remove: () => {},
          contentWindow: {
            document: {
              images: [{ complete: true }],
              open: () => {},
              write: (html) => writtenHtml.push(html),
              close: () => {}
            },
            addEventListener: () => {},
            focus: () => {},
            print: () => {
              printed = true;
            }
          }
        };
        appendedIframes.push(iframe);
        return iframe;
      }

      throw new Error(`unexpected element: ${tagName}`);
    },
    body: {
      append: () => {}
    }
  };

  try {
    const { executePrint } = usePrinter();
    const pageScaleCalls = [];

    await executePrint({
      sampleA: {
        instance: {
          command: {
            getOptions: () => ({
              paperDirection: "horizontal",
              scale: pageScaleCalls.length === 0 ? 2 : 1,
              printPixelRatio: 4
            }),
            executePageScale: (scale) => pageScaleCalls.push(scale),
            getImage: async (options) => {
              assert.deepEqual(options, {
                pixelRatio: 4,
                mode: "print"
              });
              return ["raw-page"];
            }
          }
        }
      }
    });

    assert.deepEqual(pageScaleCalls, [1, 2]);
    assert.deepEqual(fillRectCalls, [[0, 0, 2100, 2970]]);
    assert.equal(drawImageCalls.length, 1);
    assert.equal(drawImageCalls[0][1], 0);
    assert.equal(drawImageCalls[0][2], 0);
    assert.equal(drawImageCalls[0][3], 2100);
    assert.equal(drawImageCalls[0][4], 1484.8484848484848);
    assert.equal(appendedIframes.length, 1);
    assert.equal(writtenHtml[0].includes('src="composed-1"'), true);
    assert.equal(printed, true);
  } finally {
    globalThis.document = previousDocument;
    globalThis.window = previousWindow;
    globalThis.Image = previousImage;
    globalThis.setTimeout = previousSetTimeout;
  }
});
