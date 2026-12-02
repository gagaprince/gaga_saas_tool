#!/usr/bin/env bash
# 本机执行的一键发布：rsync 推送源码 → 修正属主 → 远程构建并重启。
# 前提：~/.ssh/config 已配置免密主机别名（默认 gagaprince），服务器已按
# doc/deployment.md「附录 A」完成初始化（saas 用户、/opt/node22、sudoers）。
# 用法：bash deploy/publish-remote.sh [ssh 主机别名]
set -euo pipefail

HOST="${1:-gagaprince}"
REMOTE_APP="/opt/saas/app"

cd "$(dirname "$0")/.."

echo "==> [1/3] rsync 推送源码到 ${HOST}:${REMOTE_APP}"
# node_modules/.next 含本机平台二进制与构建产物，必须排除后在服务器重建
rsync -az --delete -e "ssh -o BatchMode=yes" \
  --exclude '/node_modules' \
  --exclude '/.next' \
  --exclude '/tsconfig.tsbuildinfo' \
  --exclude '/.env*' \
  ./ "${HOST}:${REMOTE_APP}/"

echo "==> [2/3] 修正远程目录属主为 saas"
ssh "${HOST}" "chown -R saas:saas /opt/saas"

echo "==> [3/3] 远程构建并重启服务"
ssh "${HOST}" "runuser -l saas -c 'bash ${REMOTE_APP}/deploy/server-build.sh'"
