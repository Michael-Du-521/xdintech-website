const library = document.querySelector('[data-blog-library]');
if (library) {
  const search = library.querySelector('input[type="search"]');
  const filters = [...library.querySelectorAll('[data-category]')];
  const stories = [...library.querySelectorAll('[data-story]')];
  const count = library.querySelector('[data-result-count]');
  const empty = library.querySelector('[data-empty]');
  let category = '全部';
  function update() {
    const query = search.value.normalize('NFKC').trim().toLocaleLowerCase();
    let visible = 0;
    for (const story of stories) {
      const match = (category === '全部' || story.dataset.storyCategory === category)
        && story.dataset.search.normalize('NFKC').toLocaleLowerCase().includes(query);
      story.hidden = !match;
      if (match) visible++;
    }
    count.textContent = `共 ${visible} 篇文章`;
    empty.hidden = visible !== 0;
  }
  for (const filter of filters) filter.addEventListener('click', () => {
    category = filter.dataset.category;
    for (const button of filters) button.setAttribute('aria-pressed', String(button === filter));
    update();
  });
  search.addEventListener('input', update);
  library.querySelector('[data-blog-controls]').hidden = false;
  update();
}

const config = document.querySelector('[data-mcp-config]');
const environment = document.querySelector('[data-mcp-environment]');
function updateConfig() {
  if (!config || !environment) return;
  const endpoint = environment.value === 'local'
    ? 'http://127.0.0.1:4173/mcp'
    : 'https://mcp.xdintech.cn/mcp';
  config.textContent = JSON.stringify({ mcpServers: { xdintech: { url: endpoint } } }, null, 2);
  document.querySelector('[data-config-note]').textContent = environment.value === 'local'
    ? '本地测试：先在仓库运行 pnpm dev，服务地址默认为 4173 端口。'
    : '正式地址规划；域名绑定和生产验收完成后可用。配置格式以客户端要求为准。';
}
environment?.addEventListener('change', updateConfig);
for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    const target = document.getElementById(button.dataset.copy);
    const feedback = document.getElementById(button.getAttribute('aria-describedby'));
    try {
      await navigator.clipboard.writeText(target.textContent.trim());
      feedback.textContent = '已复制。';
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(target);
      selection.removeAllRanges();
      selection.addRange(range);
      feedback.textContent = '请复制已选中的文本。';
    }
  });
}
