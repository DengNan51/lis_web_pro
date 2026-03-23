
/**
 * 这里 preflight 被设置为 false，
 * 意味着 Tailwind CSS 的 Preflight 功能将被禁用。
 * Preflight 是 Tailwind CSS 的一种基础样式重置，
 * 它基于 modern-normalize 来提供一致的跨浏览器样式。
 * 禁用它意味着这些默认的样式重置将不会被应用到你的项目中。
 */
export default {
  corePlugins: {
    preflight: false
  },
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};