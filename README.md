# 嘎嘎的万能工具箱

面向个人 / 小团队的在线工具站，围绕 SEO 长尾流量搭建，规划 100+ 个独立工具页。线上地址：https://tools.gagaprince.top 。完整选题见 [doc/tool-ideas-100.md](./doc/tool-ideas-100.md)，部署与 SEO 手册见 [doc/README.md](./doc/README.md)。

## 技术栈

- Next.js 16（App Router）+ React 19 + TypeScript
- Tailwind CSS 4
- 五语言国际化（简体/繁体中文、英语、日语、韩语，proxy 语言协商 + `[lang]` 前缀路由），方案见 [doc/i18n.md](./doc/i18n.md)
- pnpm

## 快速开始

```bash
pnpm install
pnpm dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看站点。

## 常用命令

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 启动本地开发服务器（热更新） |
| `pnpm build` | 生产环境构建 |
| `pnpm start` | 运行生产构建产物 |
| `pnpm lint` | ESLint 代码检查 |

## 目录说明

- `src/app/[lang]/`：App Router 页面与路由（嵌套在语言动态段下），`src/proxy.ts` 负责语言协商重定向
- `src/components/`：页面组件（导航、工具卡片、图标等），`src/components/tools/` 为各工具客户端组件
- `src/config/`：工具注册表、图标配置与工具组件动态映射（导航页的唯一数据源）
- `src/i18n/`：国际化配置、五语文案、语言 Provider 与切换器
- `public/`：静态资源
- `doc/`：技术与产品文档（含飞书同步的选题清单），详见 [doc/README.md](./doc/README.md)
- `AGENTS.md`：项目规范（含文档与实现同步的强约束）
