<!--
 * @Author: @tangby 447765893@qq.com
 * @Date: 2024-07-17 17:43:10
 * @LastEditors: @tangby 447765893@qq.com
 * @LastEditTime: 2025-03-15 13:46:57
 * @FilePath: \medicalsystem\src\components\hisButton\index.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="his_button">
    <el-button
      :class="[
        props.plain ? 'plainClass' : '',
        props.plain ? 'custom-hover' : '',
      ]"
      v-bind="$attrs"
      :loading="props.loading"
      :plain="props.plain"
      :style="props.plain ? getButtonStyle(props.color) : ''"
      :type="props.type"
      :icon="props.icon"
      :disabled="props.disabled"
      :size="props.size"
      @click="debounceClick"
      :color="props.color"
    >
      {{ props.text }}
      <template v-if="props.svg" #icon>
        <img :src="getIconSrc(props.svg)" alt="" />
      </template>
      <slot />
    </el-button>
  </div>
</template>

<script setup>
import { reactive, ref, toRefs, useSlots } from "vue";
import { debounce, throttle } from "lodash";
// 导入你所有可能用到的 SVG 图标
import export_svg from "@/assets/svgicon/export.svg";
import print_svg from "@/assets/svgicon/print.svg";
import undo_svg from "@/assets/svgicon/undo.svg"; //刷新
import plus_svg from "@/assets/svgicon/plus.svg"; //添加
import up_arrow_svg from "@/assets/svgicon/up_arrow.svg"; //添加
import down_arrow_svg from "@/assets/svgicon/down_arrow.svg"; //添加
import view_svg from "@/assets/svgicon/view.svg"; //查看
import download_svg from "@/assets/svgicon/download.svg"; //字典下载
import import_svg from "@/assets/svgicon/import.svg"; //字典导入
const props = defineProps({
  plain: {
    type: Boolean,
    default: true,
  },
  color: {
    type: String,
    default: "",
  },
  icon: {
    type: [String,Object],
    default: "",
  },
  type: {
    type: String,
    default: "",
  },
  text: {
    type: String,
    default: "",
  },
  svg: {
    type: String,
    default: "",
  },
  throttleTime: {
    type: Number,
    default: 2e3,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  size: {
    type: String,
    default:
      window.screen.width < 1920 || window.screen.height < 1080
        ? "small"
        : "default",
  },
  borderColorFilter: {
    // 边框颜色的滤镜 默认0.5
    type: Number,
    default: 0.5,
  },
});
const emits = defineEmits(["click"]);
const click = () => {
  emits("click");
};

const debounceClick = throttle(click, props.throttleTime);

const hexToRgba = (hex, opacity = 0.3) => {
  // 去掉#号
  hex = hex.replace("#", "");
  // 处理3位和6位的十六进制颜色
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((hexChar) => hexChar + hexChar)
      .join("");
  }
  // 将十六进制颜色转换为RGB
  const bigint = parseInt(hex, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  // 返回rgba颜色值
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

const getButtonStyle = (color) => {
  if (props.disabled) {
    // return {
    //   "--hover-color": color,
    //   "--hover-bg-color": hexToRgba(color, 0.1),
    //   "--hover-border-color": hexToRgba(color, 0.5),
    //   filter: "grayscale(100%)" // 添加灰度滤镜
    // };
    return {
      "--hover-color": "#CCCCCC", // 禁用时的字体颜色（灰色）
      "--hover-bg-color": "#FFFFFF", // 禁用时的背景颜色（浅灰）
      "--hover-border-color": "#CCCCCC", // 禁用时的边框颜色（灰色）
    };
  } else {
    return {
      "--hover-color": color,
      "--hover-bg-color": hexToRgba(color, 0.1),
      "--hover-border-color": hexToRgba(color, props.borderColorFilter),
    };
  }
};

const getIconSrc = (slot) => {
  switch (slot) {
    case "export":
      return export_svg;
    case "print":
      return print_svg;
    case "undo":
      return undo_svg;
    case "plus":
      return plus_svg;
    case "upArrow":
      return up_arrow_svg;
    case "downArrow":
      return down_arrow_svg;
    case "view":
      return view_svg;
    case "download":
      return download_svg;
    case "import":
      return import_svg;
    default:
      return "";
  }
};
</script>

<style lang="scss" scoped>
.his_button {
  font-size: 0px;
  .plainClass {
    background-color: #ffffff !important;
    color: var(--hover-color) !important;
    border: 1.5px solid var(--hover-border-color) !important;
  }
  .custom-hover:hover {
    color: var(--hover-color) !important;
    background-color: var(--hover-bg-color) !important;
    border: 1.5px solid var(--hover-border-color) !important;
  }
}
</style>
