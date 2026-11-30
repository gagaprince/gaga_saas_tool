<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## 项目规范

### 文档与实现同步（强约束）

- 每实现一个新功能或改动现有行为，必须在**同一个提交**内同步更新 `doc/` 下对应文档，不允许让文档落后于代码。
- `doc/README.md` 是文档总入口和「功能 → 实现」索引：新增功能必须在其「功能实现索引」表中登记入口文件路径与职责，保证从文档能直接定位到技术实现。
- 文档引用代码统一使用仓库相对路径（如 `src/config/tools.ts`），文件名或目录调整时同步修正文档中的引用。
- 带 `source` frontmatter 的飞书同步文档（如 `doc/tool-ideas-100.md`）是**只读快照**，禁止手工修改；原文变更走同步流程覆盖，并在 `doc/README.md` 更新同步时间与版本。
- 修改配置驱动的数据结构（如 `ToolMeta`、分类定义）时，同步更新 `doc/README.md` 中的流程说明与类型摘要。

### 工程约定

- 工具信息的唯一数据源是 `src/config/tools.ts`，组件中禁止硬编码工具列表；新增工具遵循 `doc/README.md` 的「新增工具流程」。
- 样式统一使用 Tailwind CSS，品牌色为 `brand`（`#009a61`，定义在 `src/app/globals.css`），不要在组件中写散落的色值。
- 图标使用 `src/components/tool-icon.tsx` 内置 SVG 体系，通过 `src/config/tool-icons.ts` 映射，不引入第三方图标库。
- 项目文档与面向用户的文案使用中文，代码标识符使用英文。
