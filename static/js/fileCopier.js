// fileCopier.js
const fs = require('fs/promises');
const path = require('path');
const fsSync = require('fs');

/**
 * 核心逻辑：递归复制文件和目录
 * @param {string} src 源路径 (Source Path)
 * @param {string} dest 目标路径 (Destination Path)
 * @param {Set<string>} allowedExtensions 允许复制的文件后缀集合 (例如：new Set(['.jpg', '.png']))
 * @param {string} rootSrcDir 最初的源目录，用于计算相对路径 (Initial Source Directory)
 */
async function recursiveCopy(src, dest, allowedExtensions, rootSrcDir) {
    try {
        const stats = await fs.lstat(src);

        if (stats.isDirectory()) {
            // 1. 如果是目录，首先在目标目录创建对应的目录
            if (!fsSync.existsSync(dest)) {
                await fs.mkdir(dest, { recursive: true });
                console.log(`✅ 创建目录: ${path.relative(rootSrcDir, dest)}`);
            }

            // 2. 读取目录内容并递归处理
            const entries = await fs.readdir(src);
            for (const entry of entries) {
                const srcPath = path.join(src, entry);
                const destPath = path.join(dest, entry);

                await recursiveCopy(srcPath, destPath, allowedExtensions, rootSrcDir);
            }

        } else if (stats.isFile()) {
            // 3. 如果是文件，进行后缀过滤
            const fileExtension = path.extname(src).toLowerCase();

            if (allowedExtensions.has(fileExtension)) {
                // 后缀在允许列表中，复制文件
                await fs.copyFile(src, dest);
                const relativeSrc = path.relative(rootSrcDir, src);
                console.log(`⭐ 复制文件: ${relativeSrc}`);
            } else {
                // 后缀不在允许列表中，跳过
                const relativeSrc = path.relative(rootSrcDir, src);
                console.log(`⏭️ 跳过文件: ${relativeSrc} (后缀: ${fileExtension})`);
            }
        }

    } catch (error) {
        // 忽略 ENOENT 错误（文件或目录不存在），因为可能是某些系统文件或在读取过程中被删除
        if (error.code !== 'ENOENT') {
             console.error(`❌ 错误处理 ${path.relative(rootSrcDir, src)}:`, error.message);
        }
    }
}


/**
 * 模块导出函数：开始文件复制任务
 * @param {string} sourceDir 源目录路径
 * @param {string} targetDir 目标目录路径
 * @param {string[]} extensionsArray 允许复制的文件后缀数组 (例如：['.jpg', '.png'])
 */
async function copyFilesByExtension(sourceDir, targetDir, extensionsArray) {
    // 检查源目录是否存在
    if (!fsSync.existsSync(sourceDir)) {
        console.error(`\n❌ 错误: 源目录不存在: ${sourceDir}`);
        return;
    }

    // 将后缀数组转换为 Set，确保后缀为小写，并包含点号 '.'
    const allowedExtensions = new Set(
        extensionsArray.map(ext => ext.startsWith('.') ? ext.toLowerCase() : `.${ext.toLowerCase()}`)
    );

    console.log(`--- 文件复制任务开始 ---`);
    console.log(`源目录: ${path.resolve(sourceDir)}`);
    console.log(`目标目录: ${path.resolve(targetDir)}`);
    console.log(`允许复制的后缀: ${Array.from(allowedExtensions).join(', ')}`);
    console.log(`------------------------`);

    // 调用递归函数开始复制
    await recursiveCopy(sourceDir, targetDir, allowedExtensions, sourceDir);

    console.log(`\n--- 文件复制任务完成 ---`);
}

module.exports = {
    copyFilesByExtension
};