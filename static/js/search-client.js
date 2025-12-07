/**
 * search-client.js
 * 实现前端搜索功能的代码
 */
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    const resultsContainer = document.getElementById('searchResults');
    let searchIndex = [];

    // 加载搜索索引
    fetch('/search.json')
        .then(response => response.json())
        .then(data => { searchIndex = data; })
        .catch(error => { console.error('加载 search.json 失败:', error); });

    // 监听输入事件
    searchInput.addEventListener('input', () => {
        const query = searchInput.value.trim().toLowerCase();
        resultsContainer.innerHTML = '';
        if (query.length === 0) {
            resultsContainer.style.display = 'none';
            return;
        }
        // 简单的包含匹配搜索 (标题和内容)
        const filteredResults = searchIndex.filter(post => {
            return post.title.toLowerCase().includes(query) ||
                post.content.toLowerCase().includes(query);
        });

        if (filteredResults.length > 0) {
            resultsContainer.style.display = 'block';
            filteredResults.slice(0, 8).forEach(post => { // 最多显示8条
                const resultItem = document.createElement('a');
                resultItem.href = post.link;
                resultItem.className = 'search-result-item';
                resultItem.innerHTML = `<h4>${post.title}</h4><small>📂 ${post.category}</small>`;
                resultsContainer.appendChild(resultItem);
            });
        } else {
            resultsContainer.style.display = 'block';
            resultsContainer.innerHTML = '<div style="padding: 12px 15px; color: #9ca3af;">没有找到相关文章。</div>';
        }
    });

    // 点击外部关闭搜索结果
    document.addEventListener('click', (e) => {
        if (!resultsContainer.contains(e.target) && e.target !== searchInput) {
            resultsContainer.style.display = 'none';
        }
    });
});