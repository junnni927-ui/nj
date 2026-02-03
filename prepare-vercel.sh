#!/bin/bash

# Vercel 部署准备脚本

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}================================${NC}"
echo -e "${BLUE}Vercel 部署准备${NC}"
echo -e "${BLUE}================================${NC}"
echo ""

# 检查 Git
if [ -d ".git" ]; then
    echo -e "${GREEN}✓ Git 仓库已初始化${NC}"
else
    echo -e "${YELLOW}正在初始化 Git 仓库...${NC}"
    git init
    git add .
    git commit -m "Initial commit: verification code tool"
    echo -e "${GREEN}✓ Git 仓库已初始化${NC}"
fi

echo ""
echo -e "${GREEN}================================${NC}"
echo -e "${GREEN}准备完成！${NC}"
echo -e "${GREEN}================================${NC}"
echo ""
echo "下一步："
echo ""
echo -e "${YELLOW}方式 1: 使用 Vercel CLI${NC}"
echo "  1. 安装 Vercel CLI: npm install -g vercel"
echo "  2. 登录: vercel login"
echo "  3. 部署: vercel"
echo ""
echo -e "${YELLOW}方式 2: 通过 GitHub 集成${NC}"
echo "  1. 在 GitHub 创建仓库"
echo "  2. 添加远程仓库:"
echo "     git remote add origin https://github.com/your-username/your-repo.git"
echo "  3. 推送代码:"
echo "     git branch -M main"
echo "     git push -u origin main"
echo "  4. 在 Vercel 导入项目"
echo ""
echo -e "${BLUE}详细文档: VERCEL-DEPLOY.md${NC}"
echo ""
