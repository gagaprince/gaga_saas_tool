# SaaS 小工具站

面向个人 / 小团队的在线工具站，围绕 SEO 长尾流量搭建，规划 100+ 个独立工具页。完整选题见 [doc/tool-ideas-100.md](./doc/tool-ideas-100.md)。

## 技术栈

- Next.js 16（App Router）+ React 19 + TypeScript
- Tailwind CSS 4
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

- `src/app/`：App Router 页面与路由
- `src/components/`：页面组件（导航、工具卡片、图标等）
- `src/config/`：工具注册表与图标配置（导航页的唯一数据源）
- `public/`：静态资源
- `doc/`：技术与产品文档（含飞书同步的选题清单），详见 [doc/README.md](./doc/README.md)
- `AGENTS.md`：项目规范（含文档与实现同步的强约束）
