#!/usr/bin/env bash
# 百度普通收录「API 主动推送」：从线上 sitemap 提取 URL，只推送历史未提交过的新增页面。
#
# 背景：百度对新站/低权重站点关闭了 sitemap 提交入口（平台显示「今日提交上限 0 条」、
# 输入框置灰），API 主动推送是新站期唯一稳定的收录通知通道，每日有小额配额（当日有效）。
#
# 密钥不入库：平台复制的完整「接口调用地址」（含 token）放在服务器
# /opt/saas/baidu-push.env 的 BAIDU_PUSH_URL，权限 600、属主 saas。
# 未配置时脚本直接跳过，发布流程不受影响。
#
# 用法：bash deploy/baidu-push.sh
set -euo pipefail

SITE="${BAIDU_PUSH_SITE:-https://tools.gagaprince.top}"
ENV_FILE="${BAIDU_PUSH_ENV:-/opt/saas/baidu-push.env}"
STATE_FILE="${BAIDU_PUSH_STATE:-/opt/saas/.baidu-pushed-urls}"
BATCH_SIZE="${BAIDU_PUSH_BATCH:-10}"
SITEMAP_URL="${SITE}/sitemap.xml"

# 统一以 saas 身份运行，避免 root 手工执行后状态文件属主错乱
if [[ "$(id -un)" == "root" ]] && id -u saas >/dev/null 2>&1; then
  exec runuser -u saas -- bash "$(readlink -f "$0")" "$@"
fi

if [[ -f "${ENV_FILE}" ]]; then
  # shellcheck disable=SC1090
  source "${ENV_FILE}"
fi

if [[ -z "${BAIDU_PUSH_URL:-}" ]]; then
  echo "==> 未配置 BAIDU_PUSH_URL（${ENV_FILE}），跳过百度推送"
  exit 0
fi

WORK_DIR="$(mktemp -d)"
trap 'rm -rf "${WORK_DIR}"' EXIT

echo "==> 拉取 ${SITEMAP_URL}"
curl -fsS "${SITEMAP_URL}" \
  | grep -o '<loc>[^<]*</loc>' \
  | sed 's#</\?loc>##g' \
  | sort -u > "${WORK_DIR}/all.txt"

touch "${STATE_FILE}"
sort -u "${STATE_FILE}" > "${WORK_DIR}/pushed.txt"
comm -23 "${WORK_DIR}/all.txt" "${WORK_DIR}/pushed.txt" > "${WORK_DIR}/new.txt"

TOTAL="$(wc -l < "${WORK_DIR}/all.txt" | tr -d ' ')"
NEW_COUNT="$(wc -l < "${WORK_DIR}/new.txt" | tr -d ' ')"

if [[ "${NEW_COUNT}" -eq 0 ]]; then
  echo "==> sitemap 共 ${TOTAL} 条 URL，均已推送过，无需重复提交"
  exit 0
fi

echo "==> sitemap 共 ${TOTAL} 条 URL，待推送 ${NEW_COUNT} 条，按每批 ${BATCH_SIZE} 条提交"
split -l "${BATCH_SIZE}" "${WORK_DIR}/new.txt" "${WORK_DIR}/chunk-"

for chunk in "${WORK_DIR}"/chunk-*; do
  CHUNK_COUNT="$(wc -l < "${chunk}" | tr -d ' ')"
  RESP="$(curl -sS -H 'Content-Type:text/plain' --data-binary "@${chunk}" "${BAIDU_PUSH_URL}")"
  echo "    本批 ${CHUNK_COUNT} 条 → ${RESP}"
  if echo "${RESP}" | grep -q '"error"'; then
    echo "    百度返回错误（常见为当日配额用完），剩余 URL 保留，下次执行自动续推" >&2
    exit 1
  fi
  cat "${chunk}" >> "${STATE_FILE}"
done

sort -u -o "${STATE_FILE}" "${STATE_FILE}"
echo "==> 推送完成，已推送状态记录于 ${STATE_FILE}"
