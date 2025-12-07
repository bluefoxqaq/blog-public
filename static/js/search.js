// utils/search.js
const fs = require('fs/promises');
const path = require('path');

const OUTPUT_DIR = 'output';

/**
 * 生成搜索索引文件 (JSON)
 * @param {Array<object>} postsData - 包含所有文章元数据的数组
 */
async function renderSearchIndex(postsData) {
    // 过滤并映射数据，只保留搜索所需的字段，减小文件体积
    const searchIndex = postsData.map(post => ({
        title: post.title,
        link: post.linkPath,
        category: post.category,
        // 简易版：搜索全文。未来优化可只存储摘要。
        content: post.content
    }));

    const jsonContent = JSON.stringify(searchIndex);
    const outputFilePath = path.join(OUTPUT_DIR, 'search.json');

    // 确保输出目录存在 (虽然 buildSite 已经做过，但为了模块独立性再做一次无妨)
    await fs.mkdir(path.dirname(outputFilePath), { recursive: true });
    await fs.writeFile(outputFilePath, jsonContent);
}

module.exports = {
    renderSearchIndex
};