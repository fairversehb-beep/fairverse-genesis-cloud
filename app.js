// app.js - 前端主逻辑
const BACKEND_URL = window.location.origin; // 自动匹配你的Vercel域名

// 1. 检查后端连接
async function checkBackendConnection() {
    const statusEl = document.getElementById('systemStatus');
    const endpointEl = document.getElementById('vercelEndpoint');
    
    endpointEl.innerHTML = `后端端点: <code>${BACKEND_URL}</code>`;
    
    try {
        const resp = await fetch(BACKEND_URL + '/api/generate', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({prompt: 'ping'}) });
        const data = await resp.json();
        if(resp.status === 405 || data.message) {
            statusEl.innerHTML = `<span class="success">✅ 云端AI服务连接正常</span>`;
            console.log('后端服务状态:', data);
        } else {
            statusEl.innerHTML = `<span class="error">⚠️ 服务返回异常</span>`;
        }
    } catch (error) {
        statusEl.innerHTML = `<span class="error">❌ 无法连接到云端服务，请确保Vercel已部署</span>`;
        console.error('连接测试失败:', error);
    }
}

// 2. 测试AI生成函数
async function testAIFunction() {
    const prompt = document.getElementById('promptInput').value.trim();
    const statusEl = document.getElementById('statusStep1');
    
    if (!prompt) {
        statusEl.innerHTML = `<span class="error">请输入描述文字</span>`;
        return;
    }
    
    statusEl.innerHTML = `<span class="loading">🔄 正在调用云端AI服务，请稍候...</span>`;
    
    try {
        const response = await fetch(BACKEND_URL + '/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: prompt })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            statusEl.innerHTML = `
                <span class="success">✅ 云端AI服务调用成功！</span><br><br>
                <strong>您的指令:</strong> ${prompt}<br>
                <strong>服务响应:</strong> ${result.message}<br>
                <strong>模拟预览:</strong><br>
                < img src="${result.mockData.imageUrl}" alt="预览图" style="max-width: 300px; border-radius: 8px; margin-top: 10px;">
                <br><small>（当前为模拟效果，下一步将集成真实AI生成）</small>
            `;
        } else {
            statusEl.innerHTML = `<span class="error">❌ 服务错误: ${result.error || '未知错误'}</span>`;
        }
    } catch (error) {
        statusEl.innerHTML = `<span class="error">❌ 网络请求失败: ${error.message}</span>`;
        console.error('AI测试失败:', error);
    }
}

// 3. 钱包连接函数（预留）
async function connectWallet() {
    alert('钱包连接功能将在下一步与区块链合约集成后开放。');
}

console.log('Fairverse Genesis 前端已加载。后端URL:', BACKEND_URL);