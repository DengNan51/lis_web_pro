const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')
const pkgPath = path.resolve(__dirname, 'package.json')

// 校验文件合法性
const requiredFiles = [
  'index.vue',
  'utils.js',
  'plugins.js',
  'README.md'
]

console.log('📦 检查必需文件...')
requiredFiles.forEach(file => {
  const filePath = path.resolve(__dirname, file)
  if (!fs.existsSync(filePath)) {
    throw new Error(`缺少必需文件: ${file}`)
  }
  console.log(`✓ ${file}`)
})

// 缓存项目 package.json
const sourcePkg = fs.readFileSync(pkgPath, 'utf-8')

// 删除无用属性
const targetPkg = JSON.parse(sourcePkg)
Reflect.deleteProperty(targetPkg, 'devDependencies')

console.log('\n📝 准备发布配置...')
fs.writeFileSync(pkgPath, JSON.stringify(targetPkg, null, 2))

// 发布包
try {
  console.log('\n🚀 开始发布到 npm...')
  execSync('npm publish', { 
    cwd: __dirname,
    stdio: 'inherit' 
  })
  console.log('\n✅ 发布成功!')
} catch (error) {
  console.error('\n❌ 发布失败:', error.message)
  throw error
} finally {
  // 还原
  console.log('\n🔄 还原 package.json...')
  fs.writeFileSync(pkgPath, sourcePkg)
  console.log('✓ 完成')
}
