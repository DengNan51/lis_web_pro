import test from "node:test";
import assert from "node:assert/strict";

import {
  createBrowserImagePrinter
} from "../../../src/components/templatePrint/composables/browserImagePrinter.js";

const createPrintEnvironment = ({ images = [{ complete: true }] } = {}) => {
  const writtenHtml = [];
  const contentWindowListeners = new Map();
  const windowListeners = new Map();
  const timers = [];
  let printed = false;
  let removeCount = 0;

  const iframe = {
    style: {},
    remove: () => {
      removeCount += 1;
    },
    contentWindow: {
      document: {
        images,
        open: () => {},
        write: (html) => writtenHtml.push(html),
        close: () => {}
      },
      addEventListener: (eventName, callback) => {
        contentWindowListeners.set(eventName, callback);
      },
      focus: () => {},
      print: () => {
        printed = true;
      }
    }
  };

  return {
    documentRef: {
      createElement: (tagName) => {
        assert.equal(tagName, "iframe");
        return iframe;
      },
      body: {
        append: () => {}
      }
    },
    windowRef: {
      addEventListener: (eventName, callback) => {
        windowListeners.set(eventName, callback);
      }
    },
    setTimeoutFn: (callback, delay) => {
      timers.push({ callback, delay });
      return timers.length;
    },
    contentWindowListeners,
    windowListeners,
    timers,
    writtenHtml,
    getRemoveCount: () => removeCount,
    wasPrinted: () => printed
  };
};

test("native image printer maps horizontal paper direction to landscape", async () => {
  const environment = createPrintEnvironment();
  const printer = createBrowserImagePrinter(environment);

  await printer.printNativeImages(["native-page"], {
    paperDirection: "horizontal"
  });

  assert.equal(environment.writtenHtml.length, 1);
  assert.equal(
    environment.writtenHtml[0].includes("@page { size: landscape; margin: 0; }"),
    true
  );
  assert.equal(environment.writtenHtml[0].includes("width: 100vw"), true);
  assert.equal(environment.writtenHtml[0].includes("height: 100vh"), true);
  assert.equal(environment.writtenHtml[0].includes("object-fit: contain"), true);
  assert.equal(environment.wasPrinted(), true);
  assert.equal(environment.contentWindowListeners.has("afterprint"), true);
  assert.equal(environment.windowListeners.has("focus"), true);
  assert.equal(environment.timers.some(({ delay }) => delay === 60000), true);
});

test("browser image printer removes its iframe only once across cleanup triggers", async () => {
  const environment = createPrintEnvironment();
  const printer = createBrowserImagePrinter(environment);

  await printer.printNativeImages(["native-page"]);

  environment.contentWindowListeners.get("afterprint")();
  environment.windowListeners.get("focus")();
  environment.timers.find(({ delay }) => delay === 1000).callback();
  environment.timers.find(({ delay }) => delay === 60000).callback();

  assert.equal(environment.getRemoveCount(), 1);
});

test("browser image printer cleans up when a print image fails to load", async () => {
  const image = { complete: false };
  const environment = createPrintEnvironment({ images: [image] });
  const printer = createBrowserImagePrinter(environment);

  const printPromise = printer.printNativeImages(["broken-page"]);
  image.onerror(new Error("print image load failed"));

  await assert.rejects(printPromise, /print image load failed/);
  assert.equal(environment.wasPrinted(), false);
  assert.equal(environment.getRemoveCount(), 1);
});
