#!/bin/bash

# 验证码获取工具 - 快速导出脚本
# 使用方法: bash export-package.sh

set -e

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}================================${NC}"
echo -e "${BLUE}验证码获取工具 - 导出部署包${NC}"
echo -e "${BLUE}================================${NC}"
echo ""

# 定义包名
PACKAGE_NAME="verification-code-tool-$(date +%Y%m%d_%H%M%S).tar.gz"

# 文件列表
FILES=(
    "src/"
    "package.json"
    "pnpm-lock.yaml"
    ".coze"
    "scripts/"
    ".gitignore"
    "ecosystem.config.js"
    "nginx.conf"
    "quick-deploy.sh"
    "DEPLOY-GUIDE.md"
    "README-DEPLOY.md"
)

echo -e "${YELLOW}正在打包项目文件...${NC}"

# 创建 tar 包
tar -czf "$PACKAGE_NAME" "${FILES[@]}"

# 检查是否成功
if [ $? -eq 0 ]; then
    FILE_SIZE=$(du -h "$PACKAGE_NAME" | cut -f1)
    echo -e "${GREEN}✓ 打包成功！${NC}"
    echo ""
    echo "包文件: ${GREEN}$PACKAGE_NAME${NC}"
    echo "大小: ${GREEN}$FILE_SIZE${NC}"
    echo ""
    echo "下一步："
    echo -e "  1. 将包上传到服务器:"
    echo -e "     ${YELLOW}scp $PACKAGE_NAME user@your-server-ip:/tmp/${NC}"
    echo ""
    echo -e "  2. 在服务器上解压并部署:"
    echo -e "     ${YELLOW}ssh user@your-server-ip${NC}"
    echo -e "     ${YELLOW}cd /var/www${NC}"
    echo -e "     ${YELLOW}tar -xzf /tmp/$PACKAGE_NAME${NC}"
    echo -e "     ${YELLOW}mv verification-code-tool-* verification-code-tool${NC}"
    echo -e "     ${YELLOW}cd verification-code-tool${NC}"
    echo -e "     ${YELLOW}bash quick-deploy.sh${NC}"
    echo ""
else
    echo -e "${YELLOW}✗ 打包失败${NC}"
    exit 1
fi
