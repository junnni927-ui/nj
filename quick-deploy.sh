#!/bin/bash

# 验证码获取工具 - 快速公网部署脚本
# 使用方法: bash quick-deploy.sh

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}================================${NC}"
echo -e "${BLUE}验证码获取工具 - 公网部署${NC}"
echo -e "${BLUE}================================${NC}"
echo ""

# 检查是否为 root 用户
if [ "$EUID" -eq 0 ]; then
    echo -e "${RED}请不要使用 root 用户运行此脚本${NC}"
    exit 1
fi

# 1. 检查系统环境
echo -e "${YELLOW}[1/7] 检查系统环境...${NC}"

if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo -e "${GREEN}✓ Node.js 已安装: $NODE_VERSION${NC}"
else
    echo -e "${RED}✗ Node.js 未安装${NC}"
    echo "请先安装 Node.js 24+:"
    echo "  curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -"
    echo "  sudo apt-get install -y nodejs"
    exit 1
fi

if command -v pnpm &> /dev/null; then
    PNPM_VERSION=$(pnpm -v)
    echo -e "${GREEN}✓ pnpm 已安装: $PNPM_VERSION${NC}"
else
    echo -e "${YELLOW}正在安装 pnpm...${NC}"
    npm install -g pnpm
fi

# 2. 安装依赖
echo -e "${YELLOW}[2/7] 安装项目依赖...${NC}"
pnpm install --frozen-lockfile

# 3. 构建项目
echo -e "${YELLOW}[3/7] 构建项目...${NC}"
pnpm run build

# 4. 安装 PM2
echo -e "${YELLOW}[4/7] 安装 PM2 进程管理器...${NC}"
if ! command -v pm2 &> /dev/null; then
    npm install -g pm2
    echo -e "${GREEN}✓ PM2 已安装${NC}"
else
    echo -e "${GREEN}✓ PM2 已存在${NC}"
fi

# 5. 配置 PM2
echo -e "${YELLOW}[5/7] 配置 PM2...${NC}"

# 更新 ecosystem.config.js 中的路径
PROJECT_DIR=$(pwd)
sed -i "s|/var/www/projects|$PROJECT_DIR|g" ecosystem.config.js

# 启动服务
pm2 start ecosystem.config.js --update-env
pm2 save

echo -e "${GREEN}✓ PM2 服务已启动${NC}"

# 6. 创建日志目录
echo -e "${YELLOW}[6/7] 配置日志目录...${NC}"
sudo mkdir -p /var/log/verification-code-tool
sudo chown $USER:$USER /var/log/verification-code-tool
echo -e "${GREEN}✓ 日志目录已创建${NC}"

# 7. 配置 Nginx
echo -e "${YELLOW}[7/7] 配置 Nginx...${NC}"

if command -v nginx &> /dev/null; then
    echo -e "${GREEN}✓ Nginx 已安装${NC}"
    
    # 询问是否配置 Nginx
    read -p "是否配置 Nginx 反向代理? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        read -p "请输入你的域名或服务器IP: " DOMAIN_OR_IP
        
        # 复制配置文件
        sudo cp nginx.conf /etc/nginx/sites-available/verification-code-tool
        
        # 替换域名或IP
        sudo sed -i "s|YOUR_DOMAIN_OR_IP|$DOMAIN_OR_IP|g" /etc/nginx/sites-available/verification-code-tool
        
        # 启用配置
        sudo ln -sf /etc/nginx/sites-available/verification-code-tool /etc/nginx/sites-enabled/
        
        # 测试配置
        sudo nginx -t
        
        if [ $? -eq 0 ]; then
            sudo systemctl restart nginx
            echo -e "${GREEN}✓ Nginx 配置成功${NC}"
        else
            echo -e "${RED}✗ Nginx 配置失败，请检查配置文件${NC}"
        fi
    fi
else
    echo -e "${YELLOW}Nginx 未安装，跳过 Nginx 配置${NC}"
    echo "如需配置 Nginx，请先安装: sudo apt install nginx"
fi

# 8. 配置防火墙
echo -e "${YELLOW}配置防火墙...${NC}"

if command -v ufw &> /dev/null; then
    sudo ufw allow 80/tcp
    sudo ufw allow 443/tcp
    echo -e "${GREEN}✓ 防火墙已配置${NC}"
fi

# 完成
echo ""
echo -e "${GREEN}================================${NC}"
echo -e "${GREEN}部署完成！${NC}"
echo -e "${GREEN}================================${NC}"
echo ""
echo "应用访问地址："
if command -v nginx &> /dev/null; then
    echo -e "  HTTP:  ${GREEN}http://$DOMAIN_OR_IP${NC}"
else
    echo -e "  直接:  ${GREEN}http://$(hostname -I | awk '{print $1}'):5000${NC}"
fi
echo ""
echo "常用命令："
echo -e "  查看状态: ${YELLOW}pm2 status${NC}"
echo -e "  查看日志: ${YELLOW}pm2 logs verification-code-tool${NC}"
echo -e "  重启服务: ${YELLOW}pm2 restart verification-code-tool${NC}"
echo -e "  停止服务: ${YELLOW}pm2 stop verification-code-tool${NC}"
echo ""
echo "下一步："
echo "  1. 测试访问上面的 URL"
echo "  2. 如需 HTTPS，运行: sudo certbot --nginx -d YOUR_DOMAIN"
echo ""
