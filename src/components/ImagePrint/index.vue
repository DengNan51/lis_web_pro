<!--
 * @Description: 图片打印组件 - 支持多图片分页打印
 * 使用 iframe 隔离打印，彻底避免父级 overflow:hidden 截断多页问题
-->
<template>
    <!-- 组件无需渲染任何 DOM，打印通过 iframe 完成 -->
    <div style="display:none"></div>
</template>

<script setup>
import { nextTick } from 'vue';

/**
 * 等待一批 img 元素全部加载完成
 */
const waitForImgElements = (imgElements) => {
    return new Promise((resolve) => {
        if (!imgElements || imgElements.length === 0) {
            resolve();
            return;
        }
        let loadedCount = 0;
        const total = imgElements.length;
        const done = () => {
            loadedCount++;
            if (loadedCount >= total) resolve();
        };
        imgElements.forEach((img) => {
            if (img.complete && img.naturalWidth > 0) {
                done();
            } else {
                img.onload = done;
                img.onerror = done;
            }
        });
    });
};

/**
 * 打印图片
 * @param {Array<string>} imageUrls - 图片URL数组
 */
const print = async (imageUrls) => {
    if (!imageUrls || imageUrls.length === 0) {
        console.warn('没有可打印的图片');
        return;
    }

    console.log('准备打印图片数量:', imageUrls.length);

    // 创建隐藏的 iframe（不设置固定高度，让内容自适应）
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:210mm;border:none;';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument || iframe.contentWindow.document;

    // 构建每张图片的 HTML（每页一张）
    const pagesHtml = imageUrls.map((url, index) => {
        const isLast = index === imageUrls.length - 1;
        return `<div class="print-page${isLast ? ' last' : ''}">
            <img src="${url}" alt="打印图片" class="print-image" />
        </div>`;
    }).join('');

    doc.open();
    doc.write(`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  @page { 
    margin: 0; 
    size: A4 portrait;
  }
  html, body { 
    margin: 0; 
    padding: 0; 
    width: 100%;
    height: auto;
  }
  .print-page {
    width: 100%;
    min-height: 297mm;
    page-break-after: always;
    page-break-inside: avoid;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
  }
  .print-page.last {
    page-break-after: auto;
  }
  .print-image {
    display: block;
    max-width: 100%;
    max-height: 297mm;
    width: auto;
    height: auto;
    object-fit: contain;
  }
  @media print {
    .print-page {
      page-break-after: always;
      page-break-inside: avoid;
    }
    .print-page.last {
      page-break-after: auto;
    }
  }
</style>
</head>
<body>${pagesHtml}</body>
</html>`);
    doc.close();

    // 等待 iframe 内图片加载完成
    await nextTick();
    const imgs = doc.querySelectorAll('img');
    await waitForImgElements(Array.from(imgs));

    // 额外等待一帧，确保布局完成
    await new Promise(resolve => setTimeout(resolve, 200));

    console.log('实际渲染的页面数:', doc.querySelectorAll('.print-page').length);

    // 触发 iframe 内打印
    iframe.contentWindow.focus();
    iframe.contentWindow.print();

    // 打印对话框关闭后移除 iframe
    // afterprint 事件兼容性较好，作为降级也用 setTimeout
    const cleanup = () => {
        try { document.body.removeChild(iframe); } catch {}
    };
    iframe.contentWindow.addEventListener('afterprint', cleanup, { once: true });
    setTimeout(cleanup, 60000); // 最长保留 60s 兜底
};

// 暴露方法给父组件
defineExpose({
    print
});
</script>
