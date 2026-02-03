#!/bin/bash

# 验证码获取工具 - 自动部署脚本

set -e

echo "================================"
echo "验证码获取工具 - 开始部署"
echo "================================"

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 检查 Node.js
echo -e "${YELLOW}检查 Node.js 版本...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}Node.js 未安装，请先安装 Node.js 24+${NC}"
    exit 1
fi

NODE_VERSION=$(node -v)
echo -e "${GREEN}Node.js 版本: $NODE_VERSION${NC}"

# 检查 pnpm
echo -e "${YELLOW}检查 pnpm...${NC}"
if ! command -v pnpm &> /dev/null; then
    echo -e "${YELLOW}pnpm 未安装，正在安装...${NC}"
    npm install -g pnpm
fi

PNPM_VERSION=$(pnpm -v)
echo -e "${GREEN}pnpm 版本: $PNPM_VERSION${NC}"

# 安装依赖
echo -e "${YELLOW}安装依赖...${NC}"
pnpm install

# 构建项目
echo -e "${YELLOW}构建项目...${NC}"
pnpm run build

# 检查是否安装了 PM2
if command -v pm2 &> /dev/null; then
    echo -e "${YELLOW}使用 PM2 启动服务...${NC}"
    pm2 start ecosystem.config.js --update-env
    pm2 save
    echo -e "${GREEN}服务已通过 PM2 启动${NC}"
else
    echo -e "${YELLOW}直接启动服务（未安装 PM2）...${NC}"
    echo -e "${YELLOW}建议安装 PM2 以获得更好的生产环境体验：npm install -g pm2${NC}"
    pnpm run start &
    echo $! > /tmp/verification-code-tool.pid
fi

# 创建日志目录
sudo mkdir -p /var/log/verification-code-tool
sudo chown $USER:$USER /var/log/verification-code-tool

echo ""
echo -e "${GREEN}================================${NC}"
echo -e "${GREEN}部署完成！${NC}"
echo -e "${GREEN}================================${NC}"
echo ""
echo "应用已启动，访问地址："
echo -e "  本地: ${GREEN}http://localhost:5000${NC}"
echo -e "  服务器: ${GREEN}http://$(hostname -I | awk '{print $1}'):5000${NC}"
echo ""
echo "常用命令："
echo -e "  查看状态: ${YELLOW}pm2 status${NC}"
echo -e "  查看日志: ${YELLOW}pm2 logs verification-code-tool${NC}"
echo -e "  重启服务: ${YELLOW}pm2 restart verification-code-tool${NC}"
echo -e "  停止服务: ${YELLOW}pm2 stop verification-code-tool${NC}"
echo ""
