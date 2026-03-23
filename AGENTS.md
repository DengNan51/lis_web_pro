
- “修改前先检查目标文件编码，若不是 UTF-8，不要直接写回，先说明。”
- “所有代码文件必须用 UTF-8 无 BOM 保存。”
- “如果需要用 PowerShell 写文件，必须显式指定 UTF-8 无 BOM。”

- 框架：Vue3（组合式API）
- 组件库：Element Plus
- 路由：vue-router
- 状态管理：Pinia
- 文件编码：强制读写UTF-8

- 通用组件：src/components（全局可复用组件）
- 通用Hooks：src/hooks（自定义组合式函数）
- 通用工具函数：src/utils（工具类/辅助函数）
- 页面组件：src/views（路由对应的页面文件）
- API接口：src/api（接口请求相关代码）