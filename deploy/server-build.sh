#!/usr/bin/env bash
# 服务器侧构建脚本（rsync 发布方式配套，替代依赖 Git 远端的 deploy.sh）。
# 以 saas 身份执行：runuser -l saas -c 'bash /opt/saas/app/deploy/server-build.sh'
# 流程：装依赖 → 构建 → 重启服务 → 本机健康检查，构建成功后才重启。
set -euo pipefail

APP_DIR="/opt/saas/app"
PORT="${PORT:-3000}"

cd "${APP_DIR}"

echo "==> [1/4] 安装依赖（按 lockfile）"
pnpm install --frozen-lockfile

echo "==> [2/4] 生产构建（Next 16 Turbopack）"
pnpm build

echo "==> [3/4] 重启服务并健康检查"
sudo /usr/bin/systemctl restart saas
HEALTHY=0
for i in $(seq 1 10); do
  if curl -fsS "http://127.0.0.1:${PORT}/" -o /dev/null; then
    echo "    健康检查通过 ✓（第 ${i} 次探测）"
    echo "构建版本：$(git rev-parse --short HEAD 2>/dev/null || echo unknown)"
    HEALTHY=1
    break
  fi
  sleep 1
done

if [[ "${HEALTHY}" -ne 1 ]]; then
  echo "    健康检查失败，请查看：journalctl -u saas -n 50" >&2
  exit 1
fi

echo "==> [4/4] 百度主动推送（仅新增 URL，未配置自动跳过）"
bash "${APP_DIR}/deploy/baidu-push.sh" || echo "    百度推送未完成（通常是当日配额用完），不影响本次发布"
