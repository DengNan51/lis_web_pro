import * as echarts from "echarts";

// 将图表转化为图片
export function generateChartImage(option, width = "600px", height = "400px") {
  // 创建一个临时容器
  const tempContainer = document.createElement("div");
  tempContainer.style.position = "absolute";
  tempContainer.style.width = width; // 设置图片目标宽度
  tempContainer.style.height = height; // 设置图片目标高度
  tempContainer.style.visibility = "hidden"; // 隐藏容器
  document.body.appendChild(tempContainer);

  // 初始化图表到临时容器
  const tempChart = echarts.init(tempContainer);
  tempChart.setOption(option);
  tempChart.resize();

  // 生成图片数据 URL
  const imgDataURL = tempChart.getDataURL({
    type: "png", // 图片格式
    pixelRatio: 5, // 清晰度
    backgroundColor: "#fff", // 背景颜色
  });
  // 清理临时容器
  document.body.removeChild(tempContainer);

  return imgDataURL;
}
