// toc.js 提取标题生成 TOC 目录

const slugify = require('slugify');

/**
 * TocIdGenerator 类
 * 用于生成与 markdown-it-anchor 保持一致的 ID。
 * 确保 slugify 的配置与 index.js 中 mdAnchor 的配置完全相同。
 */
const slugifyOptions = { lower: true, remove: /[*+~.()'"!:@]/g };

/**
 * 从 Markdown 内容中提取 H2 和 H3 标题，并手动生成 TOC HTML 字符串。
 * 修复：现在会忽略代码块内的标题符号。
 * @param {string} markdownContent - 原始 Markdown 文本
 * @returns {string} - 生成的 TOC HTML 列表
 */
function generateTocHtml(markdownContent) {
    // 将内容按行拆分
    const lines = markdownContent.split('\n');
    
    // 状态变量：记录当前是否处于代码块中
    let inCodeBlock = false;
    
    const tocEntries = [];

    // 匹配 ## (H2) 和 ### (H3) 标题的正则（去掉了 g 和 m 修饰符，因为我们现在是逐行匹配）
    // 假设标题前没有多余空格，且 # 后必须有空格
    const headerRegexLine = /^(#{2,4})\s+(.*)$/;
    
    // 匹配围栏代码块标记的正则 (``` 或 ~~~ 开头，允许前面有少量空格)
    const codeFenceRegex = /^\s*(`{3,}|~{3,})/;

    // 逐行遍历 Markdown 内容
    for (const line of lines) {
        // 1. 检查这一行是否是代码块围栏标记
        if (codeFenceRegex.test(line)) {
            // 如果遇到围栏标记，切换状态（如果进就出，如果出就进）
            inCodeBlock = !inCodeBlock;
            // 围栏标记行本身肯定不是标题，直接跳过
            continue;
        }

        // 2. 如果当前处于代码块内部，直接跳过这一行，不进行标题检查
        if (inCodeBlock) {
            continue;
        }

        // 3. 只有在代码块外部时，才检查这一行是否是标题
        const match = headerRegexLine.exec(line);
        if (match) {
            const level = match[1].length;
            const text = match[2].trim();

            // 使用相同的 slugify 逻辑生成 ID，确保点击能跳转
            const id = slugify(text, slugifyOptions);

            tocEntries.push({ level, text, id });
        }
    }

    if (tocEntries.length === 0) {
        return '';
    }

    // t调试输出，提取到的目录标题是什么
    // console.log(tocEntries)

    // Let html = ... (以下 HTML 构建逻辑保持不变)
    let html = '<ul class="toc-list">';
    let currentLevel = 2; // 我们的起始级别是 H2 (2)

    for (const entry of tocEntries) {
        const entryClass = `toc-item toc-level-${entry.level}`;

        // 处理嵌套层级
        if (entry.level > currentLevel) {
            html += '<ul>'; // 降级 (例如 H2 -> H3)
        } else if (entry.level < currentLevel) {
            // 闭合之前打开的层级
            for (let i = 0; i < currentLevel - entry.level; i++) {
                html += '</ul>';
            }
        }

        html += `<li class="${entryClass}"><a href="#${entry.id}" class="toc-link">${entry.text}</a></li>`;
        currentLevel = entry.level;
    }

    // 闭合所有剩余未闭合的 ul
    while (currentLevel > 2) {
        html += '</ul>';
        currentLevel--;
    }

    html += '</ul>';
    return html;
}

module.exports = {
    generateTocHtml,
    // 导出配置供 index.js 使用，确保一致性
    slugifyConfig: slugifyOptions
};