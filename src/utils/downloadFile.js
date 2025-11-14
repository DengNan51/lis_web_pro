// 下载文件的方法
import dayjs from "dayjs";

export const downloadFile = (blob, name = '文件', ext = 'txt') => {
    // 创建一个 URL 对象
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');

    // 设置下载链接和文件名
    link.href = url;
    link.setAttribute('download', `${name}-${dayjs().format('YYYY-MM-DD')}.${ext}`);

    // 将链接添加到文档中并触发点击
    document.body.appendChild(link);
    link.click();

    // 释放内存
    window.URL.revokeObjectURL(url);

    // 移除链接元素
    document.body.removeChild(link);
};