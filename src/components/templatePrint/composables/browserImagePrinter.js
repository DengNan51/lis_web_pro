const waitForPrintImages = (doc) => {
  const images = Array.from(doc.images || []);
  return Promise.all(images.map((image) => {
    if (image.complete) return Promise.resolve();

    return new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
    });
  }));
};

const createIframeStyle = (iframe) => {
  iframe.style.visibility = 'hidden';
  iframe.style.position = 'absolute';
  iframe.style.left = '0';
  iframe.style.top = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = 'none';
};

const resolveNativePrintPaper = (options = {}) => {
  return {
    orientation: options.paperDirection === 'horizontal' ? 'landscape' : 'portrait'
  };
};

export function createBrowserImagePrinter(dependencies = {}) {
  const getEnvironment = () => ({
    documentRef: dependencies.documentRef || globalThis.document,
    windowRef: dependencies.windowRef || globalThis.window,
    schedule: dependencies.setTimeoutFn || globalThis.setTimeout
  });

  const printImageDocument = async (base64List, { altPrefix, style }) => {
    const { documentRef, windowRef, schedule } = getEnvironment();
    const iframe = documentRef.createElement('iframe');
    createIframeStyle(iframe);
    documentRef.body.append(iframe);

    const contentWindow = iframe.contentWindow;
    if (!contentWindow) {
      iframe.remove();
      throw new Error('print iframe window unavailable');
    }

    let isCleanedUp = false;
    const cleanup = () => {
      if (isCleanedUp) return;
      isCleanedUp = true;
      iframe.remove();
    };

    try {
      const doc = contentWindow.document;
      const imageHtml = base64List
        .map((base64, index) => `<img src="${base64}" alt="${altPrefix}-${index + 1}" />`)
        .join('');

      doc.open();
      doc.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>print</title>
            <style>${style}</style>
          </head>
          <body>${imageHtml}</body>
        </html>
      `);
      doc.close();

      await waitForPrintImages(doc);

      contentWindow.addEventListener('afterprint', cleanup, { once: true });
      windowRef.addEventListener('focus', () => {
        schedule(cleanup, 1000);
      }, { once: true });
      schedule(cleanup, 60000);

      contentWindow.focus();
      contentWindow.print();
    } catch (error) {
      cleanup();
      throw error;
    }
  };

  const printNativeImages = async (base64List, options = {}) => {
    const paper = resolveNativePrintPaper(options);

    return printImageDocument(base64List, {
      altPrefix: 'native-print-page',
      style: `
        * { margin: 0; padding: 0; box-sizing: border-box; }
        @page { size: ${paper.orientation}; margin: 0; }
        html, body {
          margin: 0;
          padding: 0;
          width: 100%;
          height: 100%;
          line-height: 0;
        }
        img {
          display: block;
          width: 100vw;
          height: 100vh;
          object-fit: contain;
          page-break-after: always;
          break-after: page;
        }
        img:last-child {
          page-break-after: auto;
          break-after: auto;
        }
      `
    });
  };

  const printPortraitImages = async (base64List) => {
    return printImageDocument(base64List, {
      altPrefix: 'print-page',
      style: `
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html, body { margin: 0; padding: 0; width: 210mm; }
        @page { size: A4 portrait; margin: 0; }
        img {
          width: 210mm;
          height: 297mm;
          display: block;
          page-break-after: always;
        }
        img:last-child { page-break-after: auto; }
      `
    });
  };

  return {
    printNativeImages,
    printPortraitImages
  };
}
