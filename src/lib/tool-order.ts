/** Public catalogue ordering uses English titles; registry order is unchanged. */

import { pinyin } from 'pinyin-pro';
// 带 .ts 扩展名：这个模块会被 Node 直接加载（verify-tool-order.mts），
// 而 Node 的 ESM 解析不做扩展名补全。Vite/Astro 两边都接受这种写法。
import { categories, tools, type Locale, type Tool, type ToolCategory } from '../data/tools.ts';

/**
 * 首字符是否为汉字。
 *
 * 覆盖基本区（U+4E00–U+9FFF）与扩展 A 区（U+3400–U+4DBF）；扩展 B 及以后的字在
 * 工具名里不会出现，但写全范围也不会误伤拉丁字母与数字。
 */
export const startsWithChinese = (text: string): boolean =>
  /^[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/.test((text ?? '').trim());

/** 中文标题转成不带声调的拼音串；`type: 'array'` 保证多字词逐字转换，不受分词影响。 */
export const pinyinKey = (title: string): string =>
  (pinyin(title, { toneType: 'none', type: 'array', nonZh: 'consecutive' }) as string[])
    .join(' ')
    .toLowerCase()
    .trim();

export interface ToolSortKey {
  /** 0 = 首字符是中文，1 = 其它。 */
  group: 0 | 1;
  /** 组内比较用的键。 */
  key: string;
}

export const sortKeyOf = (tool: Tool): ToolSortKey => {
  return { group: 1, key: tool.title.en.trim().toLowerCase() };
};

/**
 * 把一个数组按上面的规则排好；`sort` 在现代引擎里是稳定的，所以键完全相同的条目
 * 会保持原来的相对顺序 —— 这里再显式兜一层下标，避免换环境后顺序漂移。
 */
export const sortTools = (input: Tool[] = tools): Tool[] =>
  input
    .map((tool, index) => ({ tool, index, key: sortKeyOf(tool) }))
    .sort((a, b) => {
      if (a.key.group !== b.key.group) return a.key.group - b.key.group;
      if (a.key.key !== b.key.key) return a.key.key < b.key.key ? -1 : 1;
      return a.index - b.index;
    })
    .map((entry) => entry.tool);

/** 全局有序的工具表，模块加载时算一次。 */
export const orderedTools: Tool[] = sortTools(tools);

export const toolsInCategory = (category: ToolCategory): Tool[] => {
  const list = orderedTools.filter((tool) => tool.category === category);
  if (category === 'text') {
    const index = list.findIndex((tool) => tool.slug === 'markdown-resume');
    if (index > 0) list.unshift(...list.splice(index, 1));
  }
  return list;
};

/**
 * 分类表的有序条目。
 *
 * `Object.entries` 会把键放宽成 `string`，于是 `toolsInCategory(key)` 会在每个渲染点
 * 报类型错；在这里收窄一次，好过在三个组件里各撒一个 `as ToolCategory`。
 */
export const categoryEntries = (): Array<[ToolCategory, Record<Locale, string>]> =>
  Object.entries(categories) as Array<[ToolCategory, Record<Locale, string>]>;
