# 📦 公网部署 - 快速开始

## 部署包已创建！

✅ **文件名**: `verification-code-tool-20260203_143257.tar.gz`  
✅ **大小**: 172K  
✅ **位置**: `/workspace/projects/`

---

## 🚀 三步完成部署

### 步骤 1: 下载部署包

从当前环境下载 `verification-code-tool-20260203_143257.tar.gz` 文件到你的本地电脑。

### 步骤 2: 上传到服务器

```bash
# 替换 user 和 your-server-ip
scp verification-code-tool-20260203_143257.tar.gz user@your-server-ip:/tmp/
```

### 步骤 3: 在服务器上执行部署

```bash
# SSH 登录服务器
ssh user@your-server-ip

# 创建目录并解压
cd /var/www
tar -xzf /tmp/verification-code-tool-20260203_143257.tar.gz
mv verification-code-tool-* verification-code-tool
cd verification-code-tool

# 运行自动部署
bash quick-deploy.sh
```

---

## 📋 部署前准备

确保你的服务器满足以下条件：

```bash
# 检查 Node.js 版本（需要 24+）
node -v

# 检查是否安装 pnpm
pnpm -v

# 如果没有，安装：
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt-get install -y nodejs
npm install -g pnpm
```

---

## 🔧 自动部署脚本功能

`quick-deploy.sh` 会自动完成：

- ✅ 安装项目依赖
- ✅ 构建生产版本
- ✅ 配置 PM2 进程管理
- ✅ 配置 Nginx 反向代理（可选）
- ✅ 配置防火墙规则
- ✅ 启动服务

---

## 🌐 访问应用

部署成功后，通过以下地址访问：

- **直接访问**: `http://your-server-ip:5000`
- **通过 Nginx**: `http://your-server-ip`
- **使用域名**: `http://your-domain.com`

---

## 📖 详细文档

完整部署指南请查看: [DEPLOY-GUIDE.md](./DEPLOY-GUIDE.md)

包含内容：
- 详细部署步骤
- 域名配置
- HTTPS/SSL 配置
- 常见问题解决
- 性能优化建议

---

## 🎯 快速命令参考

```bash
# 查看服务状态
pm2 status

# 查看日志
pm2 logs verification-code-tool

# 重启服务
pm2 restart verification-code-tool

# 停止服务
pm2 stop verification-code-tool

# 重启 Nginx
sudo systemctl restart nginx
```

---

## ❓ 需要帮助？

如果遇到问题，请检查：

1. **服务器要求**: Node.js 24+、512MB+ 内存
2. **防火墙**: 确保 80、443、5000 端口开放
3. **日志**: `pm2 logs` 查看应用日志
4. **Nginx**: `sudo tail -f /var/log/nginx/error.log` 查看 Nginx 日志

---

## ✨ 特性

- 🚀 一键部署
- 🔄 自动重启
- 📊 日志管理
- 🌐 公网访问
- 🔒 支持 HTTPS
- ⚡ 高性能
- 📱 响应式设计

---

**祝你部署成功！** 🎉

如有问题，请查看详细文档或检查日志。
