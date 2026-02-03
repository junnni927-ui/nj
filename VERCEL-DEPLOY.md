# 部署到 Vercel 完整指南

## 📋 前置要求

- GitHub/GitLab/Bitbucket 账号
- Vercel 账号（免费）
- 项目代码

---

## 🚀 方法一：使用 Vercel CLI（推荐）

### 步骤 1：安装 Vercel CLI

```bash
# 使用 npm
npm install -g vercel

# 或使用 pnpm
pnpm add -g vercel
```

### 步骤 2：登录 Vercel

```bash
vercel login
```

按照提示：
1. 选择登录方式
2. 扫描二维码或输入邮箱
3. 授权完成

### 步骤 3：部署项目

```bash
cd /workspace/projects
vercel
```

按照提示操作：

```bash
? Set up and deploy “~/workspace/projects”? [Y/n] y
? Which scope do you want to deploy to? Your Username
? Link to existing project? [y/N] n
? What's your project's name? verification-code-tool
? In which directory is your code located? ./
? Want to override the settings? [y/N] y
? Override Build Command? pnpm run build
? Override Output Directory? .next
```

### 步骤 4：确认部署

Vercel 会：
1. 上传代码
2. 安装依赖
3. 构建项目
4. 部署到云端

完成后会给你一个 URL，例如：
```
https://verification-code-tool-xyz.vercel.app
```

### 步骤 5：生产环境部署

```bash
vercel --prod
```

---

## 🌐 方法二：通过 GitHub 集成（自动化）

### 步骤 1：创建 Git 仓库

```bash
# 初始化 Git 仓库
cd /workspace/projects
git init

# 添加所有文件
git add .

# 提交
git commit -m "Initial commit: verification code tool"

# 添加远程仓库（替换为你的仓库地址）
git remote add origin https://github.com/your-username/verification-code-tool.git

# 推送到 GitHub
git branch -M main
git push -u origin main
```

### 步骤 2：在 Vercel 导入项目

1. 访问 https://vercel.com
2. 点击 "Add New Project"
3. 选择 "Continue with GitHub"
4. 授权 GitHub
5. 选择你的仓库
6. 点击 "Import"

### 步骤 3：配置项目

```
Framework Preset: Next.js
Build Command: pnpm run build
Output Directory: .next
Install Command: pnpm install
```

点击 "Deploy" 按钮。

### 步骤 4：自动部署

以后每次推送代码到 GitHub，Vercel 会自动重新部署。

---

## ⚠️ 重要：修改 package.json

由于 Vercel 默认使用 npm，而项目配置强制使用 pnpm，需要修改：

### 方式 A：修改 package.json

编辑 `package.json`：

```json
{
  "scripts": {
    "build": "bash ./scripts/build.sh",
    "dev": "bash ./scripts/dev.sh",
    "start": "bash ./scripts/start.sh",
    "ts-check": "tsc -p tsconfig.json"
  },
  "packageManager": "pnpm@9.0.0"
}
```

**移除这一行**：
```json
"preinstall": "npx only-allow pnpm",
```

### 方式 B：使用 Vercel 环境变量

在 Vercel 项目设置中添加：

```
Key: NPM_CONFIG_YARN
Value: pnpm
```

或者在 `vercel.json` 中指定：
```json
{
  "installCommand": "pnpm install --frozen-lockfile"
}
```

---

## 📦 部署清单

确保以下文件存在：

```
✅ src/app/page.tsx              # 主页面
✅ src/app/api/get-phone/route.ts
✅ src/app/api/get-msg/route.ts
✅ src/app/api/get-code/route.ts
✅ src/components/error-dialog.tsx
✅ package.json
✅ vercel.json                  # Vercel 配置
✅ tsconfig.json
✅ .gitignore
```

---

## 🔧 配置说明

### vercel.json 文件说明

```json
{
  "version": 2,                          // Vercel 版本
  "buildCommand": "pnpm run build",     // 构建命令
  "outputDirectory": ".next",           // 输出目录
  "installCommand": "pnpm install",     // 安装命令
  "framework": "nextjs",                // 框架
  "regions": ["hkg1"],                  // 部署区域（香港）
  "functions": {
    "src/app/api/**/*.ts": {
      "maxDuration": 30                 // API 超时时间（秒）
    }
  }
}
```

### 区域选项

- `hkg1` - 香港
- `sin1` - 新加坡
- `nrt1` - 东京
- `iad1` - 美国东部

---

## 🌐 访问部署后的应用

### Vercel 提供的 URL

```
https://your-project-name.vercel.app
```

### 自定义域名

1. 在 Vercel 项目设置中
2. 点击 "Domains"
3. 添加你的域名
4. 按照提示配置 DNS

---

## 🧪 测试部署

### 1. 测试页面访问

```bash
curl https://your-project-name.vercel.app
```

应该返回 HTML 内容。

### 2. 测试 API

```bash
# 测试获取手机号
curl -X POST https://your-project-name.vercel.app/api/get-phone \
  -H "Content-Type: application/json" \
  -d '{"token":"test"}'

# 测试获取验证码
curl -X POST https://your-project-name.vercel.app/api/get-msg \
  -H "Content-Type: application/json" \
  -d '{"token":"test","phone":"12345678901"}'
```

---

## 📊 监控和日志

### 查看部署日志

1. 访问 Vercel 控制台
2. 点击你的项目
3. 点击 "Deployments"
4. 点击最新的部署
5. 查看 "Build Log"

### 查看函数日志

1. 在项目页面
2. 点击 "Functions"
3. 选择 API 路由
4. 查看实时日志

---

## 🔄 持续部署

### 自动部署

每次推送代码到 GitHub 主分支，Vercel 自动部署：

```bash
# 修改代码后
git add .
git commit -m "Update feature"
git push origin main

# Vercel 自动开始部署
```

### 预览部署

创建新分支会自动创建预览 URL：

```bash
git checkout -b new-feature
# 修改代码
git add .
git commit -m "Add new feature"
git push origin new-feature

# Vercel 自动创建预览 URL
# https://your-project-name-git-branch-name.vercel.app
```

---

## ❓ 常见问题

### 1. 构建失败：找不到 pnpm

**解决方案**：在 Vercel 项目设置中添加环境变量：
```
Key: NPM_CONFIG_YARN
Value: pnpm
```

### 2. API 超时

**解决方案**：在 `vercel.json` 中增加超时时间：
```json
{
  "functions": {
    "src/app/api/**/*.ts": {
      "maxDuration": 60  // 增加到 60 秒
    }
  }
}
```

### 3. CORS 错误

**解决方案**：已在 `vercel.json` 中配置 CORS 头。

### 4. 部署后页面空白

**解决方案**：
- 检查构建日志
- 检查浏览器控制台错误
- 确保所有依赖都已安装

---

## 🎉 完成！

部署成功后：

1. **访问你的应用**：
   ```
   https://your-project-name.vercel.app
   ```

2. **任何设备都可以访问**：
   - 手机（WiFi/4G/5G）
   - 电脑
   - 平板

3. **永久免费使用**：
   - Vercel 免费套餐
   - 无限带宽
   - 自动 HTTPS
   - 全球 CDN

---

## 📞 获取帮助

- Vercel 文档: https://vercel.com/docs
- Next.js 部署: https://nextjs.org/docs/deployment

---

**祝你部署成功！** 🚀
