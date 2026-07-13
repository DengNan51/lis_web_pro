import test from "node:test";
import assert from "node:assert/strict";
import { ElMessage } from "element-plus";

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

test("printer renders non-horizontal native templates through the browser image iframe", async () => {
  const previousDocument = globalThis.document;
  const previousWindow = globalThis.window;
  const previousSetTimeout = globalThis.setTimeout;
  const getImageCalls = [];
  const pageScaleCalls = [];
  const writtenHtml = [];
  let commandPrintCount = 0;
  let iframePrintCount = 0;
  let afterPrintCount = 0;
  const options = {
    paperDirection: "vertical",
    scale: 2,
    printPixelRatio: 4
  };

  globalThis.setTimeout = (callback, delay) => {
    if (delay === 1000) callback();
    return delay;
  };
  globalThis.window = {
    addEventListener: () => {}
  };
  globalThis.document = {
    createElement: (tagName) => {
      assert.equal(tagName, "iframe");
      return {
        style: {},
        remove: () => {},
        contentWindow: {
          document: {
            images: [{
              complete: true,
              naturalWidth: 2100,
              naturalHeight: 2970
            }],
            open: () => {},
            write: (html) => writtenHtml.push(html),
            close: () => {}
          },
          addEventListener: () => {},
          focus: () => {},
          print: () => {
            iframePrintCount += 1;
          }
        }
      };
    },
    body: {
      append: () => {}
    }
  };

  try {
    const { executePrint } = usePrinter();

    await executePrint({
      sampleA: {
        instance: {
          command: {
            getOptions: () => options,
            executePrint: () => {
              commandPrintCount += 1;
            },
            executePageScale: (scale) => {
              pageScaleCalls.push(scale);
              options.scale = scale;
            },
            getImage: async (imageOptions) => {
              getImageCalls.push(imageOptions);
              return "raw-page";
            }
          }
        }
      }
    }, () => {
      afterPrintCount += 1;
    });

    assert.equal(commandPrintCount, 0);
    assert.deepEqual(pageScaleCalls, [1, 2]);
    assert.deepEqual(getImageCalls, [{
      pixelRatio: 4,
      mode: "print"
    }]);
    assert.equal(writtenHtml[0].includes("@page { size: portrait; margin: 0; }"), true);
    assert.equal(writtenHtml[0].includes('src="raw-page"'), true);
    assert.equal(writtenHtml[0].includes("width: 100vw;"), true);
    assert.equal(writtenHtml[0].includes("height: 100vh;"), true);
    assert.equal(writtenHtml[0].includes("object-fit: contain;"), true);
    assert.equal(iframePrintCount, 1);
    assert.equal(afterPrintCount, 1);
  } finally {
    globalThis.document = previousDocument;
    globalThis.window = previousWindow;
    globalThis.setTimeout = previousSetTimeout;
  }
});

test("printer keeps explicit native horizontal pages in a landscape image iframe", async () => {
  const previousDocument = globalThis.document;
  const previousWindow = globalThis.window;
  const previousImage = globalThis.Image;
  const previousSetTimeout = globalThis.setTimeout;
  const pageScaleCalls = [];
  const writtenHtml = [];
  let canvasCreationCount = 0;
  let iframePrintCount = 0;
  const options = {
    paperDirection: "horizontal",
    scale: 2,
    printPixelRatio: 4
  };

  globalThis.setTimeout = () => 1;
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
        canvasCreationCount += 1;
        return {
          width: 0,
          height: 0,
          getContext: () => ({
            set fillStyle(value) {
              this._fillStyle = value;
            },
            fillRect: () => {},
            drawImage: () => {}
          }),
          toDataURL: () => "composed-page"
        };
      }

      if (tagName === "iframe") {
        return {
          style: {},
          remove: () => {},
          contentWindow: {
            document: {
              images: [{
                complete: true,
                naturalWidth: 2970,
                naturalHeight: 2100
              }],
              open: () => {},
              write: (html) => writtenHtml.push(html),
              close: () => {}
            },
            addEventListener: () => {},
            focus: () => {},
            print: () => {
              iframePrintCount += 1;
            }
          }
        };
      }

      throw new Error(`unexpected element: ${tagName}`);
    },
    body: {
      append: () => {}
    }
  };

  try {
    const { executePrint } = usePrinter();

    await executePrint({
      sampleA: {
        printOption: {
          mode: "native"
        },
        instance: {
          command: {
            getOptions: () => options,
            executePageScale: (scale) => {
              pageScaleCalls.push(scale);
              options.scale = scale;
            },
            getImage: async () => ["raw-page"]
          }
        }
      }
    });

    assert.equal(canvasCreationCount, 0);
    assert.deepEqual(pageScaleCalls, [1, 2]);
    assert.equal(writtenHtml[0].includes("@page { size: landscape; margin: 0; }"), true);
    assert.equal(writtenHtml[0].includes('src="raw-page"'), true);
    assert.equal(writtenHtml[0].includes("composed-page"), false);
    assert.equal(iframePrintCount, 1);
  } finally {
    globalThis.document = previousDocument;
    globalThis.window = previousWindow;
    globalThis.Image = previousImage;
    globalThis.setTimeout = previousSetTimeout;
  }
});

const runNativeCaptureFailure = async (getImage) => {
  const previousSetTimeout = globalThis.setTimeout;
  const previousMessageError = ElMessage.error;
  const errorMessages = [];
  const pageScaleCalls = [];
  const timeoutCalls = [];
  let afterPrintCount = 0;
  const options = {
    paperDirection: "vertical",
    scale: 2,
    printPixelRatio: 4
  };

  globalThis.setTimeout = (callback, delay) => {
    timeoutCalls.push({ callback, delay });
    return timeoutCalls.length;
  };
  ElMessage.error = (message) => {
    errorMessages.push(message);
  };

  try {
    const { executePrint } = usePrinter();
    await executePrint({
      sampleA: {
        instance: {
          command: {
            getOptions: () => options,
            executePrint: () => {},
            executePageScale: (scale) => {
              pageScaleCalls.push(scale);
              options.scale = scale;
            },
            getImage
          }
        }
      }
    }, () => {
      afterPrintCount += 1;
    });

    return {
      afterPrintCount,
      errorMessages,
      pageScaleCalls,
      timeoutCalls
    };
  } finally {
    ElMessage.error = previousMessageError;
    globalThis.setTimeout = previousSetTimeout;
  }
};

test("printer restores scale and skips the callback when native image capture throws", async () => {
  const result = await runNativeCaptureFailure(async () => {
    throw new Error("capture failed");
  });

  assert.deepEqual(result.pageScaleCalls, [1, 2]);
  assert.equal(result.afterPrintCount, 0);
  assert.equal(result.timeoutCalls.length, 0);
  assert.deepEqual(result.errorMessages, ["原生打印失败，请重试"]);
});

test("printer restores scale and skips the callback when native image capture is empty", async () => {
  const result = await runNativeCaptureFailure(async () => [null, ""]);

  assert.deepEqual(result.pageScaleCalls, [1, 2]);
  assert.equal(result.afterPrintCount, 0);
  assert.equal(result.timeoutCalls.length, 0);
  assert.deepEqual(result.errorMessages, ["原生打印失败，请重试"]);
});

test("printer rejects a cached broken native iframe image before printing", async () => {
  const previousDocument = globalThis.document;
  const previousWindow = globalThis.window;
  const previousSetTimeout = globalThis.setTimeout;
  const previousMessageError = ElMessage.error;
  const errorMessages = [];
  const pageScaleCalls = [];
  let afterPrintCount = 0;
  let iframePrintCount = 0;
  let iframeRemoveCount = 0;
  const options = {
    paperDirection: "vertical",
    scale: 2,
    printPixelRatio: 4
  };

  globalThis.setTimeout = (callback, delay) => {
    if (delay === 1000) callback();
    return delay;
  };
  globalThis.window = {
    addEventListener: () => {}
  };
  globalThis.document = {
    createElement: (tagName) => {
      assert.equal(tagName, "iframe");
      return {
        style: {},
        remove: () => {
          iframeRemoveCount += 1;
        },
        contentWindow: {
          document: {
            images: [{
              complete: true,
              naturalWidth: 0,
              naturalHeight: 0
            }],
            open: () => {},
            write: () => {},
            close: () => {}
          },
          addEventListener: () => {},
          focus: () => {},
          print: () => {
            iframePrintCount += 1;
          }
        }
      };
    },
    body: {
      append: () => {}
    }
  };
  ElMessage.error = (message) => {
    errorMessages.push(message);
  };

  try {
    const { executePrint } = usePrinter();
    await executePrint({
      sampleA: {
        instance: {
          command: {
            getOptions: () => options,
            executePageScale: (scale) => {
              pageScaleCalls.push(scale);
              options.scale = scale;
            },
            getImage: async () => ["raw-page"]
          }
        }
      }
    }, () => {
      afterPrintCount += 1;
    });

    assert.deepEqual(pageScaleCalls, [1, 2]);
    assert.equal(iframePrintCount, 0);
    assert.equal(afterPrintCount, 0);
    assert.equal(iframeRemoveCount, 1);
    assert.deepEqual(errorMessages, ["原生打印失败，请重试"]);
  } finally {
    globalThis.document = previousDocument;
    globalThis.window = previousWindow;
    globalThis.setTimeout = previousSetTimeout;
    ElMessage.error = previousMessageError;
  }
});

test("printer waits for a pending native iframe image before printing", async () => {
  const previousDocument = globalThis.document;
  const previousWindow = globalThis.window;
  const previousSetTimeout = globalThis.setTimeout;
  const pendingImage = {
    complete: false,
    naturalWidth: 0,
    naturalHeight: 0
  };
  let iframePrintCount = 0;

  globalThis.setTimeout = () => 1;
  globalThis.window = {
    addEventListener: () => {}
  };
  globalThis.document = {
    createElement: (tagName) => {
      assert.equal(tagName, "iframe");
      return {
        style: {},
        remove: () => {},
        contentWindow: {
          document: {
            images: [pendingImage],
            open: () => {},
            write: () => {},
            close: () => {}
          },
          addEventListener: () => {},
          focus: () => {},
          print: () => {
            iframePrintCount += 1;
          }
        }
      };
    },
    body: {
      append: () => {}
    }
  };

  try {
    const { executePrint } = usePrinter();
    const printPromise = executePrint({
      sampleA: {
        instance: {
          command: {
            getOptions: () => ({
              paperDirection: "vertical",
              scale: 1,
              printPixelRatio: 4
            }),
            getImage: async () => ["raw-page"]
          }
        }
      }
    });

    for (let turn = 0; turn < 5 && !pendingImage.onload; turn += 1) {
      await Promise.resolve();
    }

    assert.equal(typeof pendingImage.onload, "function");
    assert.equal(iframePrintCount, 0);

    pendingImage.naturalWidth = 2100;
    pendingImage.naturalHeight = 2970;
    pendingImage.onload();
    await printPromise;

    assert.equal(iframePrintCount, 1);
  } finally {
    globalThis.document = previousDocument;
    globalThis.window = previousWindow;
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
              images: [{
                complete: true,
                naturalWidth: 2100,
                naturalHeight: 2970
              }],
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
