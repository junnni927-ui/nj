# 验证码获取工具 - 服务器部署指南

## 前置要求

- Linux 服务器（推荐 Ubuntu 20.04+）
- Node.js 24 或更高版本
- pnpm 包管理器
- 域名（可选，如不需要可通过 IP 访问）

## 快速部署

### 方法 1：使用部署脚本（推荐）

```bash
# 1. 克隆或上传项目到服务器
scp -r ./projects user@your-server:/var/www/

# 2. SSH 登录服务器
ssh user@your-server

# 3. 进入项目目录
cd /var/www/projects

# 4. 安装 pnpm（如果还没安装）
npm install -g pnpm

# 5. 安装依赖
pnpm install

# 6. 构建项目
pnpm run build

# 7. 启动服务
pnpm run start
```

### 方法 2：使用 PM2（推荐生产环境）

PM2 是 Node.js 应用的进程管理器，可以保持应用持续运行。

```bash
# 1. 安装 PM2
npm install -g pm2

# 2. 启动应用
pm2 start npm --name "verification-code-tool" -- start

# 3. 设置开机自启
pm2 startup
pm2 save

# 4. 查看状态
pm2 status

# 5. 查看日志
pm2 logs verification-code-tool

# 6. 重启应用
pm2 restart verification-code-tool

# 7. 停止应用
pm2 stop verification-code-tool
```

## 配置 Nginx 反向代理（推荐）

如果需要通过域名访问或配置 SSL，建议使用 Nginx。

### 1. 安装 Nginx

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install nginx

# CentOS/RHEL
sudo yum install nginx
```

### 2. 创建 Nginx 配置文件

```bash
sudo nano /etc/nginx/sites-available/verification-code-tool
```

添加以下配置：

```nginx
server {
    listen 80;
    server_name your-domain.com;  # 替换为你的域名或服务器IP

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 3. 启用配置

```bash
sudo ln -s /etc/nginx/sites-available/verification-code-tool /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 配置 SSL（HTTPS，推荐）

### 使用 Let's Encrypt 免费证书

```bash
# 1. 安装 Certbot
sudo apt install certbot python3-certbot-nginx

# 2. 获取并自动配置 SSL
sudo certbot --nginx -d your-domain.com

# 3. 证书会自动续期
sudo certbot renew --dry-run
```

## 防火墙配置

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

## 环境变量配置

如果需要配置环境变量，创建 `.env.production` 文件：

```bash
NODE_ENV=production
PORT=5000
```

## 更新部署

```bash
# 1. 拉取最新代码
cd /var/www/projects
git pull  # 或者重新上传文件

# 2. 安装依赖
pnpm install

# 3. 重新构建
pnpm run build

# 4. 重启服务
pm2 restart verification-code-tool
```

## 访问应用

- **HTTP**: `http://your-server-ip`
- **HTTPS**: `https://your-domain.com`（如果配置了 SSL）
- **本地**: `http://localhost:5000`（在服务器上）

## 故障排查

### 1. 检查服务状态

```bash
# 如果使用 PM2
pm2 status
pm2 logs verification-code-tool

# 如果直接运行
ps aux | grep node
```

### 2. 检查端口占用

```bash
sudo netstat -tlnp | grep 5000
# 或
sudo ss -tlnp | grep 5000
```

### 3. 检查防火墙

```bash
sudo ufw status  # Ubuntu/Debian
sudo firewall-cmd --list-all  # CentOS/RHEL
```

### 4. 检查 Nginx 配置

```bash
sudo nginx -t
sudo systemctl status nginx
```

## 性能优化

### 1. 启用 Nginx 缓存

```nginx
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=app_cache:10m max_size=1g inactive=60m;

server {
    # ... 其他配置 ...
    location / {
        proxy_cache app_cache;
        proxy_cache_valid 200 60m;
        proxy_pass http://localhost:5000;
        # ... 其他配置 ...
    }
}
```

### 2. 配置 PM2 集群模式

```bash
# 根据CPU核心数启动多个实例
pm2 start npm --name "verification-code-tool" -i max -- start
```

## 安全建议

1. **定期更新系统**
   ```bash
   sudo apt update && sudo apt upgrade
   ```

2. **配置 fail2ban 防止暴力破解**
   ```bash
   sudo apt install fail2ban
   ```

3. **限制访问 IP**（可选）
   ```nginx
   location / {
       allow 1.2.3.4;  # 允许的IP
       deny all;
       # ... 其他配置 ...
   }
   ```

## 监控和日志

### PM2 监控

```bash
# 实时监控
pm2 monit

# 查看详细日志
pm2 logs verification-code-tool --lines 100

# 导出日志
pm2 logs verification-code-tool --nostream > app.log
```

### Nginx 日志

```bash
# 访问日志
sudo tail -f /var/log/nginx/access.log

# 错误日志
sudo tail -f /var/log/nginx/error.log
```

## 备份建议

定期备份重要文件：

```bash
# 创建备份脚本
cat > backup.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/verification-code-tool"
mkdir -p $BACKUP_DIR

# 备份项目文件
tar -czf $BACKUP_DIR/project_$DATE.tar.gz /var/www/projects

# 保留最近7天的备份
find $BACKUP_DIR -name "project_*.tar.gz" -mtime +7 -delete
EOF

chmod +x backup.sh

# 设置定时任务
crontab -e
# 添加：每天凌晨2点执行备份
0 2 * * * /path/to/backup.sh
```

## 技术支持

如有问题，请检查：
1. Node.js 和 pnpm 版本是否符合要求
2. 端口 5000 是否被占用
3. 防火墙是否正确配置
4. Nginx 配置是否正确

## 端口说明

- **5000**: Next.js 应用端口
- **80**: HTTP 端口（Nginx）
- **443**: HTTPS 端口（Nginx）
