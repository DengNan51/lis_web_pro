// 初始化应用时预加载字体资源，减少首屏字体请求等待
export const preloadFontResources = () => {
  const fontList = [
    { href: '/font/SourceHanSansSC-Medium.otf', type: 'font/otf' },
    { href: '/font/SourceHanSansCN-Medium.ttf', type: 'font/ttf' }
  ];

  fontList.forEach((item) => {
    if (document.querySelector(`link[rel="preload"][href="${item.href}"]`)) return;
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'font';
    link.href = item.href;
    link.type = item.type;
    link.crossOrigin = 'anonymous';
    document.head.appendChild(link);
  });
};
