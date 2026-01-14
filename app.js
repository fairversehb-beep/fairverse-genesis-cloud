// 更新后的 testAIFunction - 支持真实AI生成与轮询
async function testAIFunction() {
    const prompt = document.getElementById('promptInput').value.trim();
    const statusEl = document.getElementById('statusStep1');
    
    if (!prompt) {
        statusEl.innerHTML = `<span class="error">请输入描述文字</span>`;
        return;
    }
    
    // 禁用按钮，防止重复提交
    const button = event.target;
    button.disabled = true;
    button.textContent = '🔄 AI生成中...';
    
    statusEl.innerHTML = `<span class="loading">🚀 正在调用Replicate AI引擎生成3D世界，这需要一些时间（约30秒）...</span>`;
    
    try {
        // 1. 发起生成请求
        const response = await fetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: prompt })
        });
        
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.error || '生成请求失败');
        }
        
        if (result.status === 'processing' && result.predictionId) {
            // 2. 开始轮询生成状态
            statusEl.innerHTML = `<span class="loading">⏳ AI正在创作你的"${prompt}"... 状态: 初始化</span>`;
            pollGenerationStatus(result.predictionId, prompt, statusEl);
        } else {
            statusEl.innerHTML = `<span class="error">❌ 响应格式异常</span>`;
            button.disabled = false;
            button.textContent = '🚀 测试AI生成';
        }
        
    } catch (error) {
        statusEl.innerHTML = `<span class="error">❌ 请求失败: ${error.message}</span>`;
        button.disabled = false;
        button.textContent = '🚀 测试AI生成';
    }
}

// 轮询函数：检查生成状态
async function pollGenerationStatus(predictionId, prompt, statusEl) {
    const maxAttempts = 60; // 最多尝试60次（约3分钟）
    let attempts = 0;
    
    const pollInterval = setInterval(async () => {
        attempts++;
        
        try {
            const statusResponse = await fetch(`/api/check-status?id=${predictionId}`);
            const statusResult = await statusResponse.json();
            
            if (!statusResponse.ok) {
                statusEl.innerHTML = `<span class="error">❌ 状态检查失败: ${statusResult.error}</span>`;
                clearInterval(pollInterval);
                document.querySelector('#promptInput').nextElementSibling.disabled = false;
                document.querySelector('#promptInput').nextElementSibling.textContent = '🚀 测试AI生成';
                return;
            }
            
            // 更新状态显示
            statusEl.innerHTML = `<span class="loading">⏳ AI正在创作你的"${prompt}"... (${attempts}/60) 状态: ${statusResult.status || '处理中'}</span>`;
            
            if (statusResult.status === 'succeeded') {
                clearInterval(pollInterval);
                // 3. 生成成功！
                const outputUrl = statusResult.output?.[0] || statusResult.output;
                statusEl.innerHTML = `
                    <span class="success">✅ 你的3D世界已生成完毕！</span><br><br>
                    <strong>您的指令:</strong> ${prompt}<br>
                    <strong>生成状态:</strong> 成功<br>
                    <strong>3D模型文件:</strong> <a href=" " target="_blank">点击下载/查看</a ><br>
                    <small>（这是一个真实的3D模型文件，可使用Three.js等库在网页中加载和渲染）</small>
                `;
                document.querySelector('#promptInput').nextElementSibling.disabled = false;
                document.querySelector('#promptInput').nextElementSibling.textContent = '🚀 测试AI生成';
                
            } else if (statusResult.status === 'failed') {
                clearInterval(pollInterval);
                statusEl.innerHTML = `<span class="error">❌ AI生成失败: ${statusResult.error || '未知错误'}</span>`;
                document.querySelector('#promptInput').nextElementSibling.disabled = false;
                document.querySelector('#promptInput').nextElementSibling.textContent = '🚀 测试AI生成';
            }
            
            if (attempts >= maxAttempts) {
                clearInterval(pollInterval);
                statusEl.innerHTML = `<span class="error">⏰ 生成超时，请稍后刷新页面重试</span>`;
                document.querySelector('#promptInput').nextElementSibling.disabled = false;
                document.querySelector('#promptInput').nextElementSibling.textContent = '🚀 测试AI生成';
            }
            
        } catch (error) {
            console.error('轮询错误:', error);
        }
    }, 3000); // 每3秒检查一次
}