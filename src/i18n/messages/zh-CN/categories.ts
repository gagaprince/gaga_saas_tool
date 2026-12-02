import type { ToolCategorySlug } from "@/config/tools";

/** 分类文案：名称与说明，简体中文为类型数据源 */
export const categoriesZhCN: Record<ToolCategorySlug, { name: string; description: string }> = {
  text: { name: "文本类", description: "格式化、转换、清洗与统计，浏览器本地即可完成" },
  image: { name: "图片媒体类", description: "压缩、裁剪、转换与水印等图片处理" },
  document: { name: "文档表格类", description: "CSV / Excel / PDF 的预览、转换与整理" },
  dev: { name: "开发 & 程序员工具", description: "编码、调试与配置生成的开发辅助" },
  calc: { name: "计算、校验、生活商务", description: "日期、金额、单位换算与格式校验" },
  creative: { name: "创意、营销、创作者工具", description: "二维码、短链、配色与内容排版" },
};

export type CategoryMessages = typeof categoriesZhCN;
