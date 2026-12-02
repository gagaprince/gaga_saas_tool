#!/usr/bin/env bash
# ECS 上执行的发布脚本：拉代码 → 装依赖 → 构建 → 重启 → 健康检查
# 构建成功后才重启，避免半成品上线。用法：bash /opt/saas/app/deploy/deploy.sh
set -euo pipefail

APP_NAME="saas"
APP_DIR="/opt/${APP_NAME}/app"
PORT="${PORT:-3000}"

echo "==> [1/5] 拉取最新代码"
cd "${APP_DIR}"
git fetch --tags
git reset --hard "origin/$(git rev-parse --abbrev-ref HEAD)"

echo "==> [2/5] 启用 pnpm（corepack）"
corepack enable || true
# 版本与 package.json 的 packageManager 字段保持一致，避免 @latest 漂移
corepack prepare pnpm@11.25.0 --activate || true

echo "==> [3/5] 安装依赖（按 lockfile，含构建所需 devDependencies）"
pnpm install --frozen-lockfile

echo "==> [4/5] 构建"
# Next 16 默认使用 Turbopack，Tailwind 经 @tailwindcss/turbopack 接入
pnpm build

echo "==> [5/5] 重启服务并健康检查"
sudo systemctl restart "${APP_NAME}"
for i in $(seq 1 10); do
  if curl -fsS "http://127.0.0.1:${PORT}/" -o /dev/null; then
    echo "    健康检查通过 ✓（第 ${i} 次探测）"
    echo "部署完成：$(git rev-parse --short HEAD)"
    exit 0
  fi
  sleep 1
done
echo "    健康检查失败，请查看：journalctl -u ${APP_NAME} -n 50" >&2
exit 1
