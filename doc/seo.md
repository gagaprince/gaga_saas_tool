# SEO 与收录手册

站点「嘎嘎的万能工具箱」（`https://tools.gagaprince.top`）面向百度、Google、Bing 以及大模型搜索（ChatGPT、Perplexity、豆包、文心等）的收录与排名手册。技术实现全部在仓库内、随 `tools.ts` 注册表自动生成，新增工具无需手工维护 SEO 资产。

## 一、技术资产清单（已上线）

| 资产 | 入口 | 作用 |
| --- | --- | --- |
| 站点常量与元数据工厂 | `src/lib/seo.ts` | 站点名/URL/备案号、`buildToolMetadata`（canonical、OG、Twitter、keywords）、三类 JSON-LD 生成器 |
| robots 协议 | `src/app/robots.ts` | 全站允许抓取，显式放行 GPTBot、ClaudeBot、PerplexityBot、Google-Extended、Bytespider 等 AI 蜘蛛，声明 sitemap |
| 站点地图 | `src/app/sitemap.ts` | 由注册表自动生成，仅收录 `available` 工具（首页 priority 1，工具页 0.8），每条 URL 输出五语 hreflang 交替链接与 `x-default` |
| 大模型说明文件 | `src/app/llms.txt/route.ts` | 遵循 llmstxt.org，Markdown 列出全站工具与定位，供大模型抓取理解 |
| 工具页结构化数据 | `src/components/tool-shell.tsx` | 每页输出 `WebApplication`（含免费 Offer）与 `BreadcrumbList` 两段 JSON-LD |
| 全站结构化数据 | `src/app/[lang]/layout.tsx` | 根布局按语言输出 `WebSite` JSON-LD，统一 `metadataBase`、默认 OG/Twitter 卡片 |
| 工具页元数据 | `src/app/[lang]/tools/[slug]/page.tsx` | 统一调用 `buildToolMetadata(tool, locale)`，按语言生成 title/描述并输出五语 hreflang，title 形如「JSON 格式化在线使用 \| 嘎嘎的万能工具箱」 |
| 备案信息 | `src/components/site-footer.tsx` | 页脚展示 `京ICP备2022025646号-1`，链接工信部备案查询 |

线上自检：

```bash
curl https://tools.gagaprince.top/robots.txt
curl https://tools.gagaprince.top/sitemap.xml
curl https://tools.gagaprince.top/llms.txt
curl https://tools.gagaprince.top/tools/json-formatter | grep 'application/ld+json'
```

## 二、搜索引擎平台收录（需人工操作一次）

### 1. 百度搜索资源平台（ziyuan.baidu.com）

**站点验证（已完成）**：站点 `https://tools.gagaprince.top` 已通过「HTML 标签验证」，验证标签配置在 `src/lib/seo.ts` 的 `buildSiteMetadata`（`verification.other`，`baidu-site-verification: codeva-9AeGHxEYG1`），由 `src/app/[lang]/layout.tsx` 全站 head 输出。

**sitemap 提交入口对新站关闭（平台政策，非技术故障）**：百度自 2023 年起持续收紧普通 sitemap 提交，新站/低权重站点在「普通收录 → sitemap」会看到「今日提交上限 0 条」、输入框置灰不可提交；恢复权限的 VIP 门槛很高（建站满 1 年、近 30 天日均点击上万等），新站短期无法达到。站点本身已通过全部技术自检：

```bash
# HTTP 200、Content-Type: application/xml、96 条 URL、XML 合法
curl -I https://tools.gagaprince.top/sitemap.xml
# 模拟百度蜘蛛 UA 同样可正常抓取，robots.txt 已声明 Sitemap
curl -A "Mozilla/5.0 (compatible; Baiduspider/2.0; +http://www.baidu.com/search/spider.html)" \
  https://tools.gagaprince.top/sitemap.xml
```

sitemap 保留在线即可，蜘蛛仍会通过 robots 发现并抓取；等平台未来开放提交权限后再到同一入口提交，已有提交记录不要删除。

**可行通道：API 主动推送（新站立即可用）**。新站每日有小额推送配额（本站实测确认 **10 条/天**，与「手动提交」共享、当日有效不累计，百度响应 `remain` 字段可查当日剩余额度），是新站期唯一稳定的收录通知方式。

> 落地状态（2026-12-02）：`/opt/saas/baidu-push.env` 已配置（600、saas 属主），首次推送成功 10 条（首页 + 9 个工具页），第二批返回 `over quota` 属预期行为；剩余 86 条由状态文件 `/opt/saas/.baidu-pushed-urls` 跟踪，约 9 天续推完毕。saas 用户每日 09:17 的 cron 已启用，自动消耗当日配额。

一次性人工步骤（拿推送地址）：

1. 登录百度搜索资源平台，进入站点 `tools.gagaprince.top` → 「普通收录 → API 推送」。
2. 复制页面上的「接口调用地址」整行，形如 `http://data.zz.baidu.com/urls?site=https://tools.gagaprince.top&token=xxxx`。注意 `site` 参数保持平台原样、不要做 URL 编码。
3. 把整行地址交给运维（或直接在服务器写入），落到 `/opt/saas/baidu-push.env`：

```bash
# 服务器上执行（token 不进仓库，rsync 也不会同步 .env*）
cat > /opt/saas/baidu-push.env <<'EOF'
BAIDU_PUSH_URL="http://data.zz.baidu.com/urls?site=https://tools.gagaprince.top&token=<平台分配的token>"
EOF
chmod 600 /opt/saas/baidu-push.env
chown saas:saas /opt/saas/baidu-push.env
```

自动化机制（脚本 `deploy/baidu-push.sh`，已随发布流程挂载）：

- 每次执行 `bash deploy/publish-remote.sh` 发布时，`server-build.sh` 健康检查通过后自动调用该脚本；未配置 `BAIDU_PUSH_URL` 时直接跳过，不影响发布。
- 脚本从线上 `sitemap.xml` 提取全部 URL，与状态文件 `/opt/saas/.baidu-pushed-urls` 比对，只推送新增 URL，避免浪费配额。
- 按每批 10 条分批 POST（可用 `BAIDU_PUSH_BATCH` 调整）；百度返回 `error`（常见为当日配额用完）时立即停止、已成功的批次记入状态，剩余 URL 下次执行自动续推。96 条 URL 在 10 条/天的额度下约 10 天自然推完。
- 也可随时手工触发：`ssh gagaprince 'bash /opt/saas/app/deploy/baidu-push.sh'`。
- 每日定时任务已配置：saas 用户 crontab 每天 09:17（服务器时区 Asia/Shanghai）自动执行，有新增 URL 时消耗当日配额推送、无新增则跳过；日志写入 `/opt/saas/baidu-push.log`，查看：`ssh gagaprince 'tail -n 30 /opt/saas/baidu-push.log'`；安装前的 crontab 备份在服务器 `/root/crontab.saas.backup-20261202`。
- 成功响应形如 `{"remain":9,"success":1}`，`remain` 为当日剩余额度；失败响应含 `error` 字段，脚本据此判断。

**零配置补充：手动提交**。「普通收录 → 手动提交」可直接粘贴 URL 提交，无需 token，与 API 推送共享每日额度，适合临时补提重点页面。

前提：主域名 `gagaprince.top` 已完成 ICP 备案（京ICP备2022025646号），子域名随主域名适用；未备案域名百度大陆流量基本不收录。

### 2. Google Search Console（search.google.com/search-console）

1. 添加资源，推荐「网域资源」覆盖全部子域名，按提示在阿里云 DNS 添加 TXT 记录验证。
2. 「站点地图」提交 `sitemap.xml`。
3. 用「网址检查」对首页和重点工具页逐个「请求编入索引」，加速新站沙盒期收录。

### 3. Bing Webmaster Tools（bing.com/webmasters）

- 可直接从 Google Search Console 导入配置，一次操作完成验证与 sitemap 提交；Bing 索引同时供 Microsoft Copilot 引用。

## 三、大模型搜索策略

- 不屏蔽任何 AI 蜘蛛：`robots.ts` 显式放行主流 AI UA，通配规则本身也是全允许。
- 结构化信号：`WebApplication` / `BreadcrumbList` / `WebSite` 三类 JSON-LD 帮助大模型识别实体与站点结构。
- 语义入口：`/llms.txt` 用纯 Markdown 提供机器可读的全站工具清单，内容与注册表保持同步。
- 海外 AI 搜索（ChatGPT、Perplexity）主要消费 Google/Bing 索引，国内（豆包、文心、元宝）依赖百度系与 Bytespider 抓取，因此第二章节的三个平台都必须提交。

## 四、内容与排名路线图

技术标记只解决「可收录」，排名依赖内容厚度，按优先级：

1. 工具页正文：每个工具页在交互区下方补充「工具介绍 / 使用教程 / 常见问题 FAQ」三段正文，承载长尾词（如「json 格式化后怎么压缩」）。先挑 10 个高流量工具做模板，再批量铺开。数据结构可在 `ToolMeta` 增加可选 `faq` 字段驱动。
2. 分类落地页：把 `tool-nav.tsx` 的客户端分类筛选升级为可索引路由（如 `/category/image`），每类一个页面承载分类词。
3. 外链建设：在知乎、掘金、V2EX、小红书等平台发布工具合集内容并带域名，新站前两个月外链对百度收录速度影响明显。
4. 数据监控：三个站长平台关注「索引量 > 展现量 > 点击量」漏斗，针对有展现无点击的页面优化 title 与 description。

## 五、发布与变更注意

- 新增工具并置为 `available` 后，`sitemap.xml` 与 `llms.txt` 自动包含，无需手工改动；执行 `bash deploy/publish-remote.sh` 发布即可。
- 发布流程会自动执行 `deploy/baidu-push.sh`：新上线工具的 URL 在配置 `BAIDU_PUSH_URL` 后随发布自动推送给百度，无需额外操作；未配置时自动跳过。
- 域名或品牌名变更时，只需修改 `src/lib/seo.ts` 的 `SITE_URL` / `SITE_NAME`，所有元数据、sitemap、JSON-LD 联动更新。
- `planned` 状态工具不进入 sitemap，但路由存在后如不希望被索引，需在对应页面显式输出 `robots: { index: false }`（当前 planned 工具无页面，不涉及）。

## 六、效果监控（怎么看收录效果）

SEO 是一条漏斗，每一环在不同地方看数据，推送成功只是第一环：

| 漏斗环节 | 含义 | 在哪看 |
| --- | --- | --- |
| 推送成功 | URL 已通知百度，不代表已收录 | 资源平台「普通收录 → API 推送」成功量；服务器 `/opt/saas/baidu-push.log` |
| 蜘蛛抓取 | 百度蜘蛛实际来访 | 资源平台「抓取统计 → 抓取频次」；nginx 日志（命令见下） |
| 建立索引 | 页面被收进百度库（核心指标） | 资源平台「数据监控 → 索引量」，周级更新有延迟 |
| 搜索展现 | 用户搜索时页面被展示 | 资源平台「流量与关键词」展现量 |
| 点击与排名 | 实际进站点位与平均排位 | 资源平台「流量与关键词」点击量、平均排名 |

手工抽查：

- 百度搜索 `site:tools.gagaprince.top`，列出的就是已收录页面（新站数据不全且滞后，仅作抽查）。
- 百度搜索品牌词「嘎嘎的万能工具箱」，品牌词进入首页是新站第一里程碑。
- 资源平台「抓取诊断」可手动触发单个 URL 的抓取（有每日额度），用于确认重点页面可被正常解析。

服务器日志是蜘蛛来访的一手证据（不受平台数据延迟影响）：

```bash
# 百度蜘蛛在 tools 子站的全部抓取记录
ssh gagaprince 'zcat -f /var/log/nginx/access.log* | grep "tools.gagaprince.top" | grep -i baiduspider'
# 各蜘蛛抓取次数排行
ssh gagaprince 'zcat -f /var/log/nginx/access.log* | grep "tools.gagaprince.top" | grep -oiE "(Baiduspider|Bytespider|Googlebot|bingbot|Sogou|360Spider|YisouSpider|GPTBot|ClaudeBot|PerplexityBot)" | sort | uniq -c | sort -rn'
```

基线与预期节奏（2026-12-02 观察）：

- API 推送首日成功 10 条；日志中真实 Baiduspider 尚未到访（此前仅本机模拟 UA 的自检请求），GPTBot 已在 12-01 主动抓取多个工具页，说明 robots 与页面可访问性没问题。
- 新站典型节奏：推送后 3~14 天首次抓取，2~4 周索量级开始爬升，1~3 个月才有可感知的搜索流量；百度对新站有沙盒观察期，前几周数据不动属正常，不要频繁改标题/URL。
- 日志里的 404 分两类，均无需处理：`/js/antibot-client.js`、`/licensor.js` 等是互联网扫描器的固定探测路径；`/_next/static/chunks/*.js` 旧哈希文件来自发布间隙被缓存的旧页面，下次抓取自然消失。

## 七、效果提升的优先级

技术可收录性已解决，后续按投入产出比排序：

1. **内容厚度（最大杠杆）**：当前工具页只有交互区，正文偏薄。按第四章路线先给 10 个高流量工具补「工具介绍 / 使用教程 / FAQ」三段正文，承载长尾词，这是索引量与排名的决定性因素。
2. **外链与品牌曝光**：新站期百度对外部信任信号敏感，在知乎、掘金、V2EX、小红书发工具合集文章并带域名，同时解决外链和品牌词搜索量。
3. **平台主动运营**：每天用「抓取诊断」消耗额度点名重点页；索引量起来后针对「有展现无点击」的页面优化 title 与 description。
4. **多平台分发**：尽快完成 Google Search Console（阿里云 DNS TXT 验证）与 Bing 导入，搜狗、360、神马（UC）站长平台也提交一遍，覆盖国内非百度流量与 AI 搜索引用源。
5. **流量统计兜底**：接入百度统计（tongji.baidu.com）获取搜索词与落地页数据，资源平台数据延迟时以它为准；需要在平台注册后把统计代码接入 `src/app/[lang]/layout.tsx`。
6. **保持更新节奏**：持续上线新工具并保持每日推送（已自动化），稳定的更新频率本身就是蜘蛛高频回访的信号。

## 八、数据统计（百度统计，已上线）

选型：国内工具站用百度统计，免费、国内加载快（hm.baidu.com），且与搜索资源平台同账号体系；Google Analytics 在国内网络下脚本加载不稳定，暂不接入。

### 一次性人工步骤（获取站点 ID）

1. 打开 [tongji.baidu.com](https://tongji.baidu.com)，用百度账号登录（建议与搜索资源平台同账号，数据可联动）。
2. 「管理 → 新增网站」，域名填 `tools.gagaprince.top`，网站首页填 `https://tools.gagaprince.top`，行业可选「工具类」。
3. 新增后在「代码管理」看到统计代码，形如 `https://hm.baidu.com/hm.js?a1b2c3...`，复制 `hm.js?` 后面的 **32 位 ID** 发给运维。
4. 运维把 ID 填入 `src/lib/seo.ts` 的 `BAIDU_TONGJI_ID`，执行 `bash deploy/publish-remote.sh` 发布即生效；ID 是公开值（本就输出在前端 HTML），不属于密钥。

> 落地状态（2026-12-02）：站点 ID `4992da40add8e8f572d5df9e8eaade32` 已填入并发布，线上首页与全部工具页 HTML 均能检出 `hm.baidu.com/hm.js?4992...` 脚本。注意：从服务器机房用 curl 请求 hm.js 会得到 200 + 0 字节（百度边缘对非浏览器请求的统一行为，伪造 ID 响应相同），不能据此判断 ID 有效性；生效验证以下方浏览器/后台方式为准。

### 技术实现

- 组件 `src/components/baidu-analytics.tsx` 在根布局 `src/app/[lang]/layout.tsx` 全站挂载，使用 Next 官方 `next/script`（`afterInteractive` 策略）加载 hm.js，不阻塞首屏。
- `BAIDU_TONGJI_ID` 为空字符串时组件直接返回 `null`，不产生任何脚本请求；当前线上处于该状态，填入 ID 后无需改组件。
- 单页应用适配：hm.js 只自动上报首次加载的 PV，组件通过 `usePathname` 监听路由变化，切换工具页时手动 `_hmt.push(["_trackPageView", pathname])` 补报，保证 96 个工具页的浏览都能统计到。

### 去哪儿看数据

登录 tongji.baidu.com 选中站点后：

| 想看什么 | 后台位置 |
| --- | --- |
| 实时访客、当前在线（发布后先看这里验证是否生效） | 「报告 → 实时访客」 |
| PV/UV、跳出率、停留时长总览 | 「报告 → 概况」 |
| 百度等搜索引擎带来的**搜索词** | 「流量分析 → 来源分析 → 搜索词」 |
| 哪些工具页最热门、落地页分布 | 「访问分析 → 受访页面」 |
| 访客地域、终端设备、浏览器 | 「访客分析」 |
| 外链/直接访问/书签等来源构成 | 「流量分析 → 来源分析 → 全部来源」 |

生效验证：发布后用浏览器打开站点任意页面，查看网页源码能搜到 `hm.baidu.com/hm.js`，开发者工具 Network 过滤 `hm` 能看到 hm.js 与 hm.gif 请求均为 200，几分钟内「实时访客」出现自己的访问即成功；新建站点后台可能有十几分钟到半小时的数据延迟。

与搜索资源平台的分工：资源平台回答「**有没有被收录、蜘蛛抓得勤不勤**」（索引量、抓取频次、抓取异常）；百度统计回答「**来了多少人、搜什么词进来、看了哪些页**」（流量、搜索词、受访页面）。两者搭配才能看完整个漏斗。
