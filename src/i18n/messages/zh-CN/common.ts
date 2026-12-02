/**
 * 简体中文公共文案，同时是 CommonMessages 类型的唯一数据源。
 * 其他语言的文案文件必须满足同一接口，缺键会在编译期报错。
 */
export interface CommonMessages {
  languageSwitcher: {
    label: string;
  };
  footer: {
    tagline: string;
  };
  seo: {
    titleSuffix: string;
    description: string;
    keywords: string[];
    toolTitle: string;
    breadcrumbHome: string;
  };
  home: {
    heroDescription: string;
  };
  nav: {
    searchPlaceholder: string;
    searchAriaLabel: string;
    tabsAriaLabel: string;
    allCategories: string;
    noResults: string;
    resultCount: string;
  };
  card: {
    enter: string;
    blocked: string;
    comingSoon: string;
    comingSoonAria: string;
  };
  shell: {
    breadcrumbHome: string;
    breadcrumbAriaLabel: string;
  };
  notFound: {
    title: string;
    description: string;
    backHome: string;
  };
  ui: {
    copy: string;
    copied: string;
    download: string;
    preview: string;
    sample: string;
    clear: string;
    input: string;
    output: string;
    result: string;
    generate: string;
    regenerate: string;
    generating: string;
    replaceImage: string;
    replaceFile: string;
    parseFailed: string;
    width: string;
    height: string;
    quantity: string;
    originalText: string;
    inputText: string;
    outputResult: string;
    settings: string;
    paste: string;
    example: string;
    value: string;
    fileName: string;
    fileSize: string;
    originalImage: string;
    from: string;
    to: string;
    area: string;
    resultPlaceholder: string;
    onePerLine: string;
    fileDrop: string;
    imageDrop: string;
    imageHint: string;
    tableColumn: string;
    tableSize: string;
    tablePreviewOnly: string;
    tableRagged: string;
    jsonArrayItems: string;
    jsonObjectFields: string;
    imageSelectRegion: string;
    delimComma: string;
    delimSemicolon: string;
    delimTab: string;
    delimPipe: string;
  };
}

export const commonZhCN: CommonMessages = {
  languageSwitcher: {
    label: "语言",
  },
  footer: {
    tagline: "每个工具独立页面，浏览器本地处理、即开即用。",
  },
  seo: {
    titleSuffix: "免费在线工具集合，浏览器本地处理",
    description:
      "嘎嘎的万能工具箱：免费在线工具集合，覆盖文本、图片、文档表格、开发辅助、生活计算与营销创作，全部在浏览器本地处理、数据不上传、打开即用。",
    keywords: ["在线工具", "免费工具", "工具箱", "浏览器工具", "效率工具"],
    toolTitle: "{name}在线使用",
    breadcrumbHome: "首页",
  },
  home: {
    heroDescription:
      "收录 {count} 个在线小工具，覆盖文本、图片、文档表格、开发辅助、生活计算与营销创作场景。优先选择纯浏览器本地处理的工具，数据不上传、打开即用。",
  },
  nav: {
    searchPlaceholder: "搜索工具，如 JSON、PDF、二维码…",
    searchAriaLabel: "搜索工具",
    tabsAriaLabel: "工具分类",
    allCategories: "全部",
    noResults: "没有找到与「{query}」匹配的工具，换个关键词试试。",
    resultCount: "共 {count} 个工具",
  },
  card: {
    enter: "进入",
    blocked: "待服务端",
    comingSoon: "即将上线",
    comingSoonAria: "{name}（即将上线）",
  },
  shell: {
    breadcrumbHome: "全部工具",
    breadcrumbAriaLabel: "面包屑",
  },
  notFound: {
    title: "页面不存在",
    description: "你访问的页面已下线或地址有误。",
    backHome: "返回首页",
  },
  ui: {
    copy: "复制",
    copied: "已复制",
    download: "下载",
    preview: "预览",
    sample: "示例",
    clear: "清空",
    input: "输入",
    output: "输出",
    result: "结果",
    generate: "生成",
    regenerate: "重新生成",
    generating: "正在生成…",
    replaceImage: "更换图片",
    replaceFile: "更换文件",
    parseFailed: "解析失败",
    width: "宽度",
    height: "高度",
    quantity: "数量",
    originalText: "原始文本",
    inputText: "输入文本",
    outputResult: "输出结果",
    settings: "设置",
    paste: "粘贴",
    example: "例如",
    value: "数值",
    fileName: "文件名",
    fileSize: "文件大小",
    originalImage: "原图",
    from: "从",
    to: "到",
    area: "面积",
    resultPlaceholder: "结果将实时显示在这里",
    onePerLine: "每行一条",
    fileDrop: "点击选择文件，或拖拽到此处",
    imageDrop: "点击选择图片，或拖拽到此处",
    imageHint: "支持 PNG / JPG / WebP / GIF 等常见格式，文件仅在本机处理",
    tableColumn: "列 {index}",
    tableSize: "共 {rows} 行 × {cols} 列",
    tablePreviewOnly: "，仅预览前 {max} 行",
    tableRagged:
      "检测到 {count} 行列数不齐（已按最大列数补空），首处位于第 {row} 行",
    jsonArrayItems: "{count} 项",
    jsonObjectFields: "{count} 个字段",
    imageSelectRegion: "在图片上拖拽选择区域",
    delimComma: "逗号 ,",
    delimSemicolon: "分号 ;",
    delimTab: "制表符 Tab",
    delimPipe: "竖线 |",
  },
};
