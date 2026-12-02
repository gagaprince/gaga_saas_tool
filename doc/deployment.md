# 阿里云 ECS 部署方案

面向当前小工具站的生产部署运行手册。站点现状：Next.js 16（App Router）+ React 19，页面在构建期静态预渲染，无 API 路由、无 `next/image`，工具计算全部在浏览器完成。

## 一、架构选型

### 主推：`next start` + Nginx 反向代理 + systemd

```text
浏览器
  │  HTTPS（443）
  ▼
Nginx（80/443，TLS 终止、gzip、静态强缓存、安全组入口）
  │  反向代理 127.0.0.1:3000
  ▼
Next 生产服务（`next start`，systemd 守护，仅监听本机回环）
  └─ 服务器保留完整仓库 + node_modules，pnpm build 后由 next start 提供 .next 与 public
```

- 部署资产全部在 `deploy/`：`saas.service`（systemd 单元）、`nginx.conf`（反向代理）、`deploy.sh`（一键发布）、`env.example`（环境变量样例）。
- 为什么用 `next start` 而不是 standalone：当前 `next.config.ts` 未开启 `output: "standalone"`，`next start` 直接消费 `pnpm build` 产出的 `.next`，链路最短、与本地运行方式一致；服务器保留完整依赖，排障路径和开发环境相同。
- 为什么暂不做纯静态导出：路线图里有 5 个待服务端工具（网页正文提取、Whois、链接检测、动态二维码、短链）。`next start` 保留了同进程新增 `src/app/api/` 的能力，将来加后端无需重构部署；等服务端能力明确后再评估是否切到 OSS/CDN 纯静态。
- 为什么用 systemd 而非 pm2：系统自带、开机自启、崩溃自动拉起、日志统一进 journald，少一个常驻依赖。

### 目录约定（单工作副本，无版本软链）

```text
/opt/saas/
├── app/          # git 仓库工作副本：源码 + node_modules + .next + public，即 next start 运行目录
└── .env          # 可选环境变量（密钥放这里；.env* 已被 git 忽略，git reset 不会改动它）
```

## 二、前置条件

| 项 | 要求 / 说明 |
| --- | --- |
| ECS 规格 | 最低 1 vCPU / 1 GB，建议 2 GB；构建较吃内存，1 GB 机器务必先加 swap |
| 操作系统 | Ubuntu 22.04+ / Alibaba Cloud Linux 3 / CentOS Stream 均可，命令以 Ubuntu 为主并标注差异 |
| Node.js | 22 LTS（仓库已带 `.nvmrc`） |
| 包管理器 | pnpm 11.25.0（通过 corepack 启用，版本与 `package.json` 的 `packageManager` 对齐） |
| 域名 + 备案 | **大陆 ECS 用域名对外提供 80/443 网站服务必须完成 ICP 备案**；备案未下来前只能用 IP 加端口临时访问 |
| 安全组 | 入方向放行 22（SSH）、80、443；**不要放行 3000**，Node 仅监听 127.0.0.1 |

## 三、服务器初始化（仅首次）

### 1. 基础软件与低内存 swap

```bash
# Ubuntu / Debian
sudo apt update && sudo apt install -y git nginx curl
# Alibaba Cloud Linux / CentOS 系
sudo dnf install -y git nginx curl

# 1 GB 内存机器建议加 2 GB swap（2 GB 以上可跳过）
sudo fallocate -l 2G /swapfile || sudo dd if=/dev/zero of=/swapfile bs=1M count=2048
sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

### 2. 安装 Node 22 与 pnpm

方式 A（推荐，Ubuntu/Debian）：用 NodeSource 装到 `/usr/bin/node`，与 `saas.service` 默认 `ExecStart` 一致，且不会触发 `ProtectHome` 限制。

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
sudo corepack enable
sudo corepack prepare pnpm@11.25.0 --activate
node -v && pnpm -v
```

方式 B（Alibaba Cloud Linux / CentOS 系，或需要多版本）：用 nvm 装在 `saas` 用户家目录。

```bash
sudo -u saas bash -c 'curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash'
sudo -iu saas bash -c 'nvm install 22 && nvm alias default 22 && corepack enable && corepack prepare pnpm@11.25.0 --activate'
```

> 选方式 B 时要做两处配套修改：
> 1. 把 `deploy/saas.service` 的 `ExecStart=/usr/bin/node ...` 改成 `sudo -iu saas which node` 输出的绝对路径（形如 `/home/saas/.nvm/versions/node/v22.x.x/bin/node`），并注释掉 `ProtectHome=true`，否则服务无权读取 nvm 目录。
> 2. 后续发布用登录壳执行，保证能加载 nvm：`sudo -iu saas bash /opt/saas/app/deploy/deploy.sh`。

### 3. 专用用户与目录

```bash
sudo useradd --system --create-home --shell /usr/sbin/nologin saas
sudo mkdir -p /opt/saas/app
sudo chown -R saas:saas /opt/saas
sudo -u saas git clone <你的仓库地址> /opt/saas/app
```

### 4. 免密重启授权（让发布脚本能 restart 服务）

```bash
# 若 which systemctl 不是 /usr/bin/systemctl，请替换为实际路径
echo "saas ALL=(root) NOPASSWD: /usr/bin/systemctl restart saas" | sudo tee /etc/sudoers.d/saas-deploy
sudo visudo -c
```

## 四、首次部署

### 1.（可选）环境变量

当前纯前端工具站没有必填项，未来服务端工具的密钥再放这里：

```bash
sudo -u saas cp /opt/saas/app/deploy/env.example /opt/saas/.env
sudo chmod 600 /opt/saas/.env
```

### 2. 安装 systemd 服务

```bash
sudo cp /opt/saas/app/deploy/saas.service /etc/systemd/system/saas.service
sudo systemctl daemon-reload
sudo systemctl enable saas
```

### 3. 执行一键发布

```bash
# 方式 A（NodeSource）
sudo -u saas bash /opt/saas/app/deploy/deploy.sh
# 方式 B（nvm）改用登录壳：
# sudo -iu saas bash /opt/saas/app/deploy/deploy.sh

sudo systemctl status saas --no-pager
curl -I http://127.0.0.1:3000/   # 期望 HTTP/1.1 200
```

`deploy/deploy.sh` 依次执行：拉取并硬重置到远端分支 → corepack 准备 pnpm 11.25.0 → `pnpm install --frozen-lockfile`（含构建所需 devDependencies）→ `pnpm build` → `systemctl restart saas` → 最多 10 次本机健康探测。**构建成功后才重启**，避免半成品上线；健康检查失败会以非零码退出并提示看日志。

### 4. 配置 Nginx

```bash
sudo mkdir -p /var/www/certbot
sudo cp /opt/saas/app/deploy/nginx.conf /etc/nginx/conf.d/saas.conf
# 把 server_name 改成真实域名
sudo vi /etc/nginx/conf.d/saas.conf
sudo nginx -t && sudo systemctl reload nginx
```

此时 `http://你的域名` 应能打开站点（确认安全组已放行 80）。

### 5. 配置 HTTPS

```bash
# Ubuntu
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d tools.example.com --redirect
# dnf 系：sudo dnf install -y certbot python3-certbot-nginx
```

certbot 会自动改写 Nginx 配置加上 443 监听与 80→443 跳转，并装好定时续期。也可以在阿里云 SSL 控制台申请免费证书后手动下发，适合企业统一管理。

## 五、日常运维

```bash
# 后续更新（每次合并代码后执行；nvm 环境用 sudo -iu saas）
sudo -u saas bash /opt/saas/app/deploy/deploy.sh

# 查看实时日志
journalctl -u saas -f

# 重启 / 状态 / 开机自启
sudo systemctl restart saas
sudo systemctl status saas

# 查看当前线上版本（与 git 提交对应）
git -C /opt/saas/app rev-parse --short HEAD
```

### 回滚

单工作副本没有独立 release 目录，回滚靠 git 切到旧提交后重新构建（注意不要直接跑 `deploy.sh`，它开头会 `git reset` 回远端最新）。

```bash
cd /opt/saas/app
sudo -u saas git fetch --tags
sudo -u saas git log --oneline -5
# 紧急回退到指定提交并手动重建
sudo -u saas git reset --hard <旧提交SHA>
sudo -u saas pnpm install --frozen-lockfile
sudo -u saas pnpm build
sudo systemctl restart saas
```

更推荐的常规做法：在主干上 `git revert` 出问题的提交并推送，再正常执行 `deploy.sh`，历史可追溯、不污染线上工作副本。

## 六、上线检查清单

- [ ] 安全组只开 22/80/443，3000 不对公网暴露
- [ ] 域名已 ICP 备案，80→443 强制跳转生效
- [ ] `curl -I https://域名/` 返回 200，`/_next/static/*` 响应头含长期缓存
- [ ] 抽查重依赖工具：PDF 转图片（确认 pdfjs worker 随 `.next/static` 提供、无 404）、Excel 预览、二维码 PNG/SVG 下载
- [ ] `systemctl enable saas` 已设置，机器重启后站点自动拉起
- [ ] 1 GB 机型已加 swap，构建不再 OOM

## 七、注意事项与排障

- **构建内存不足被杀**：先按第三节加 swap；仍紧张时在 `/opt/saas/.env` 设 `NODE_OPTIONS=--max-old-space-size=1536`（`saas.service` 已通过 `EnvironmentFile` 加载该文件）。
- **nvm 起不来服务**：九成是 `ExecStart` 仍写着 `/usr/bin/node` 或没关 `ProtectHome`，按第三节方式 B 的两条配套修改处理。
- **不要自行切 webpack 构建**：Next 16 默认 Turbopack，Tailwind 经 `@tailwindcss/turbopack` 接入，仓库并未安装 `@tailwindcss/postcss`，直接加 `--webpack` 会导致样式构建失败。Turbopack 构建期需要在本机回环端口起 worker，Linux 默认允许，属正常行为。
- **PDF worker 404**：`next start` 直接从 `.next/static` 提供 worker，无需手工拷贝；若出现 404，先确认 `.next/static/chunks/` 构建完整，必要时重跑 `deploy.sh`。
- **未来加 API 路由**：在 `src/app/api/` 实现后 `next start` 天然支持；涉及密钥一律放 `/opt/saas/.env`，不要写进代码或提交 git。Nginx 的 `client_max_body_size` 已预留 20 MB，按需调整。

## 八、附录 A：无 Git 远端时的 rsync 发布（gagaprince 实操）

第三至五章的标准流程假设服务器能 `git clone` 远端仓库。gagaprince（Ubuntu 20.04，2 vCPU / 1.8 GiB）实际环境有两个约束：仓库暂无 Git 远端，且服务器访问 GitHub 不通（nvm 安装脚本、NodeSource 均不可用）。因此落地时做了以下适配，架构与运维模型与标准方案完全一致。

### 与标准方案的差异

| 维度 | 标准方案 | gagaprince 实际落地 |
| --- | --- | --- |
| 代码分发 | 服务器 `git clone` + `deploy.sh` 拉取 | 本机 `rsync` 推送，`publish-remote.sh` + `server-build.sh` |
| Node 安装 | NodeSource 或 nvm | nodejs.org 官方二进制解压到 `/opt/node22`，软链到 `/usr/local/bin` |
| systemd 单元 | `deploy/saas.service`（`/usr/bin/node`） | `deploy/saas.remote.service`（`/opt/node22/bin/node`，已安装为 `/etc/systemd/system/saas.service`） |
| npm 源 | 默认 | saas 用户 `~/.npmrc` 指向 `https://registry.npmmirror.com` |
| Nginx | 单机单站 | 新增 `/etc/nginx/conf.d/saas.conf`，按 `server_name tools.gagaprince.top` 与主站（`ssl.conf` / `gagautil.conf`）共存 |
| swap | 1 GB 机型必加 | 暂未添加；1.8 GiB 内存实测 `pnpm build` 成功（构建期可用约 950 MiB），若后续 OOM 再按第三章补 2 GB swap |

### 首次初始化（已执行，留档备查）

```bash
# 1) 专用用户与目录
useradd --system --create-home --shell /bin/bash saas
mkdir -p /opt/saas/app && chown -R saas:saas /opt/saas

# 2) Node 22 官方二进制（GitHub 不通时的替代路径）
cd /tmp && curl -fSL https://nodejs.org/dist/latest-v22.x/node-v22.<x>-linux-x64.tar.xz -o node22.tar.xz
tar -xJf node22.tar.xz -C /opt
ln -sfn /opt/node-v22.<x>-linux-x64 /opt/node22
ln -sf /opt/node22/bin/{node,npm,npx,corepack} /usr/local/bin/
/opt/node22/bin/corepack enable

# 3) saas 用户的镜像源与 pnpm（版本对齐 package.json 的 packageManager）
echo "registry=https://registry.npmmirror.com" > /home/saas/.npmrc
chown saas:saas /home/saas/.npmrc
runuser -l saas -c 'corepack prepare pnpm@11.25.0 --activate'

# 4) 发布脚本需要的免密重启授权（权限必须 0440）
echo "saas ALL=(root) NOPASSWD: /usr/bin/systemctl restart saas" > /etc/sudoers.d/saas-deploy
chmod 440 /etc/sudoers.d/saas-deploy && visudo -c

# 5) systemd 单元（适配版）与 Nginx 站点
cp /opt/saas/app/deploy/saas.remote.service /etc/systemd/system/saas.service
systemctl daemon-reload && systemctl enable --now saas
cp /opt/saas/app/deploy/nginx.conf /etc/nginx/conf.d/saas.conf  # server_name 改为 tools.gagaprince.top
nginx -t && systemctl reload nginx
```

### 日常发布（本机一条命令）

```bash
# 在仓库根目录执行；默认推送 ~/.ssh/config 中的 gagaprince 别名
bash deploy/publish-remote.sh
# 也可显式指定主机别名：bash deploy/publish-remote.sh gagaprince
```

脚本依次执行：`rsync -az --delete` 推送源码（自动排除 `node_modules`、`.next`、`.env*`，本机平台二进制不会污染服务器）→ 远程 `chown saas:saas` → 以 saas 身份跑 `deploy/server-build.sh`（`pnpm install --frozen-lockfile` → `pnpm build` → `sudo systemctl restart saas` → 10 次本机健康探测 → 百度 API 主动推送，仅推送新增 URL，未配置 token 或当日配额用完都不影响发布结果）。

### 域名与端口

- `tools.gagaprince.top` 的 A 记录指向 EIP `39.101.129.207`，阿里云 DNS 托管；80 端口经 Nginx 按域名反代到 `127.0.0.1:3000`，3000 不对公网监听。
- 同一台机器上 `gagaprince.top` 主站（443 + 8080 静态站）配置未改动，两站点靠 `server_name` 分流。
- HTTPS（已落地）：本机只有 webroot 插件（无 `python3-certbot-nginx`），证书用 `certbot certonly --webroot -w /var/www/certbot -d tools.gagaprince.top` 签发，Nginx 的 443 监听与 80→443 跳转手工维护，完整配置见 `deploy/nginx.remote.conf`（即服务器上的 `/etc/nginx/conf.d/saas.conf`）。证书 2027-03-01 到期，`certbot renew --dry-run` 已验证通过，续期由现有 `certbot.timer` 自动完成，无需额外配置。
- 停用的旧服务：cms_spider 的每小时 cron 已在 2026-12-01 注释停用（备份 `/root/crontab.backup-20261201`），恢复时去掉行首注释即可。

### 回滚

标准方案的 git 回滚不适用（服务器工作副本不承载发布历史）。回滚方式：本机 `git checkout <旧提交>` 后重新执行 `bash deploy/publish-remote.sh`；紧急下线则 `systemctl disable --now saas` 并移除 `/etc/nginx/conf.d/saas.conf` 后 reload。
