# 验证码获取工具 - 公网部署完整指南

## 目录

1. [准备工作](#准备工作)
2. [快速部署](#快速部署)
3. [手动部署](#手动部署)
4. [配置域名](#配置域名)
5. [配置 HTTPS](#配置-https)
6. [访问测试](#访问测试)
7. [常见问题](#常见问题)

---

## 准备工作

### 服务器要求

- **操作系统**: Ubuntu 20.04+ / CentOS 7+ / Debian 10+
- **Node.js**: 24.0 或更高版本
- **内存**: 至少 512MB
- **磁盘**: 至少 2GB 可用空间
- **网络**: 公网 IP 或域名

### 本地要求

- 获取项目代码（从当前环境导出）
- SSH 访问权限

---

## 快速部署

### 步骤 1: 导出项目代码

在当前环境中，执行以下命令导出项目：

```bash
# 创建部署包
cd /workspace/projects
tar -czf verification-code-tool.tar.gz \
  src/ \
  package.json \
  pnpm-lock.yaml \
  .coze \
  scripts/ \
  .gitignore \
  ecosystem.config.js \
  nginx.conf \
  quick-deploy.sh

# 查看文件大小
ls -lh verification-code-tool.tar.gz
```

### 步骤 2: 上传到服务器

```bash
# 上传到服务器
scp verification-code-tool.tar.gz user@your-server-ip:/tmp/
```

### 步骤 3: 在服务器上部署

```bash
# 1. SSH 登录服务器
ssh user@your-server-ip

# 2. 创建项目目录
sudo mkdir -p /var/www
sudo chown $USER:$USER /var/www

# 3. 解压项目
cd /var/www
tar -xzf /tmp/verification-code-tool.tar.gz
mv projects verification-code-tool
cd verification-code-tool

# 4. 给部署脚本执行权限
chmod +x quick-deploy.sh

# 5. 运行快速部署
bash quick-deploy.sh
```

### 步骤 4: 访问应用

部署完成后，访问：
- `http://your-server-ip` (如果配置了 Nginx)
- `http://your-server-ip:5000` (直接访问)

---

## 手动部署

如果自动部署脚本失败，可以手动执行以下步骤：

### 1. 安装依赖

```bash
# 安装 Node.js 24
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt-get install -y nodejs

# 安装 pnpm
npm install -g pnpm

# 安装 PM2
npm install -g pm2
```

### 2. 安装项目依赖

```bash
cd /var/www/verification-code-tool
pnpm install
```

### 3. 构建项目

```bash
pnpm run build
```

### 4. 配置 PM2

```bash
# 编辑配置文件（如果需要修改路径）
nano ecosystem.config.js

# 启动服务
pm2 start ecosystem.config.js

# 保存 PM2 配置
pm2 save

# 设置开机自启
pm2 startup
```

### 5. 配置 Nginx

```bash
# 复制配置文件
sudo cp nginx.conf /etc/nginx/sites-available/verification-code-tool

# 编辑配置文件，修改域名
sudo nano /etc/nginx/sites-available/verification-code-tool
# 将 YOUR_DOMAIN_OR_IP 替换为你的域名或服务器 IP

# 启用配置
sudo ln -s /etc/nginx/sites-available/verification-code-tool /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx
```

### 6. 配置防火墙

```bash
# Ubuntu/Debian
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

# CentOS/RHEL
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload
```

---

## 配置域名

### 1. 购买域名

- 阿里云: https://wanwang.aliyun.com
- 腾讯云: https://dnspod.cloud.tencent.com
- GoDaddy: https://www.godaddy.com
- Cloudflare: https://www.cloudflare.com

### 2. 配置 DNS 解析

登录域名管理控制台，添加以下记录：

| 类型 | 主机记录 | 记录值 | TTL |
|------|---------|--------|-----|
| A | @ | 你的服务器 IP | 600 |
| A | www | 你的服务器 IP | 600 |

示例：
```
@          A    123.45.67.89
www        A    123.45.67.89
```

### 3. 等待 DNS 生效

DNS 传播通常需要 10-30 分钟，最长 48 小时。

检查是否生效：
```bash
# 检查 A 记录
dig A your-domain.com

# 检查是否指向正确的 IP
nslookup your-domain.com
```

### 4. 更新 Nginx 配置

```bash
sudo nano /etc/nginx/sites-available/verification-code-tool
```

修改 `server_name`:
```nginx
server_name your-domain.com www.your-domain.com;
```

重启 Nginx:
```bash
sudo nginx -t
sudo systemctl restart nginx
```

---

## 配置 HTTPS

### 使用 Let's Encrypt 免费证书

#### 1. 安装 Certbot

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install certbot python3-certbot-nginx

# CentOS/RHEL
sudo yum install certbot python3-certbot-nginx
```

#### 2. 获取 SSL 证书

```bash
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

按提示操作：
1. 输入邮箱地址
2. 同意服务条款
3. 选择是否共享邮箱
4. 证书会自动配置并生效

#### 3. 自动续期

Let's Encrypt 证书有效期 90 天，Certbot 会自动配置续期。

测试续期：
```bash
sudo certbot renew --dry-run
```

### 手动配置 SSL（如果有证书文件）

```bash
# 复制证书文件到服务器
scp your-cert.pem user@server:/etc/ssl/certs/
scp your-key.pem user@server:/etc/ssl/private/

# 编辑 Nginx 配置
sudo nano /etc/nginx/sites-available/verification-code-tool
```

添加 HTTPS 配置：
```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/ssl/certs/your-cert.pem;
    ssl_certificate_key /etc/ssl/private/your-key.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    
    # ... 其他配置 ...
}

# HTTP 重定向到 HTTPS
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}
```

---

## 访问测试

### 1. 测试本地访问

```bash
# 在服务器上测试
curl http://localhost:5000

# 应该返回 HTML 内容
```

### 2. 测试公网访问

```bash
# 从外部访问
curl http://your-server-ip

# 或在浏览器访问
http://your-server-ip
```

### 3. 检查服务状态

```bash
# PM2 状态
pm2 status

# 查看 PM2 日志
pm2 logs verification-code-tool

# 查看 Nginx 状态
sudo systemctl status nginx

# 查看 Nginx 日志
sudo tail -f /var/log/nginx/verification-code-tool-access.log
```

### 4. 测试 API

```bash
# 测试获取手机号 API
curl -X POST http://your-domain.com/api/get-phone \
  -H "Content-Type: application/json" \
  -d '{"token":"test"}'

# 测试获取验证码 API
curl -X POST http://your-domain.com/api/get-msg \
  -H "Content-Type: application/json" \
  -d '{"token":"test","phone":"12345678901"}'
```

---

## 常见问题

### Q1: 无法访问网站

**可能原因：**
1. 防火墙未开放端口
2. 服务未启动
3. Nginx 配置错误

**解决方案：**
```bash
# 检查防火墙
sudo ufw status

# 开放端口
sudo ufw allow 5000/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# 检查服务状态
pm2 status
sudo systemctl status nginx

# 查看日志
pm2 logs verification-code-tool
sudo tail -f /var/log/nginx/error.log
```

### Q2: PM2 服务启动失败

**可能原因：**
1. Node.js 版本不匹配
2. 端口被占用
3. 依赖未安装

**解决方案：**
```bash
# 检查 Node.js 版本
node -v

# 检查端口占用
sudo netstat -tlnp | grep 5000

# 杀死占用进程
sudo kill -9 <PID>

# 重新安装依赖
pnpm install

# 重启服务
pm2 restart verification-code-tool
```

### Q3: Nginx 502 Bad Gateway

**可能原因：**
1. Next.js 服务未启动
2. 端口配置错误
3. 防火墙阻止

**解决方案：**
```bash
# 检查 Next.js 是否运行
pm2 status

# 检查端口
sudo netstat -tlnp | grep 5000

# 检查 Nginx 配置
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx
```

### Q4: SSL 证书错误

**可能原因：**
1. DNS 解析未生效
2. 证书已过期
3. 配置错误

**解决方案：**
```bash
# 检查 DNS
nslookup your-domain.com

# 检查证书有效期
sudo certbot certificates

# 续期证书
sudo certbot renew

# 强制重新申请
sudo certbot --force-renewal
```

### Q5: 构建失败

**可能原因：**
1. 内存不足
2. 依赖冲突
3. Node.js 版本不匹配

**解决方案：**
```bash
# 增加交换空间
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# 清理缓存重新安装
rm -rf node_modules
pnpm install

# 检查 Node.js 版本
node -v
```

---

## 性能优化

### 1. 启用 PM2 集群模式

```bash
# 根据核心数启动多个实例
pm2 delete verification-code-tool
pm2 start ecosystem.config.js -i max
pm2 save
```

### 2. 配置 Nginx 缓存

在 nginx.conf 中添加：
```nginx
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=app_cache:10m max_size=1g inactive=60m;

location / {
    proxy_cache app_cache;
    proxy_cache_valid 200 60m;
    # ... 其他配置 ...
}
```

### 3. 启用 gzip 压缩

在 nginx.conf 的 http 块中添加：
```nginx
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/javascript;
```

---

## 监控和维护

### 查看实时监控
```bash
pm2 monit
```

### 日志管理
```bash
# 清空日志
pm2 flush

# 导出日志
pm2 logs --nostream > app.log

# 日志轮转配置
pm2 install pm2-logrotate
```

### 更新应用
```bash
# 1. 备份
cp -r /var/www/verification-code-tool /var/www/verification-code-tool.backup

# 2. 拉取新代码
cd /var/www/verification-code-tool
git pull  # 或重新上传文件

# 3. 更新依赖
pnpm install

# 4. 重新构建
pnpm run build

# 5. 重启服务
pm2 restart verification-code-tool
```

---

## 技术支持

如有问题，请检查：
1. [官方文档](https://nextjs.org/docs)
2. [PM2 文档](https://pm2.keymetrics.io/docs)
3. [Nginx 文档](https://nginx.org/en/docs/)

---

## 安全建议

1. 定期更新系统和依赖
   ```bash
   sudo apt update && sudo apt upgrade
   pnpm update
   ```

2. 配置 fail2ban 防止暴力破解
   ```bash
   sudo apt install fail2ban
   ```

3. 使用强密码和 SSH 密钥
   ```bash
   ssh-keygen -t rsa -b 4096
   ```

4. 定期备份数据
   ```bash
   # 创建备份脚本
   tar -czf backup-$(date +%Y%m%d).tar.gz /var/www/verification-code-tool
   ```

---

## 完成

恭喜！你的验证码获取工具已成功部署到公网。

现在你可以通过以下地址访问：
- HTTP: `http://your-domain.com`
- HTTPS: `https://your-domain.com`（如果配置了 SSL）

祝你使用愉快！ 🎉
