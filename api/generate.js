// api/generate.js - 云端AI生成服务（Vercel Serverless Function）
export default async function handler(request, response) {
    // 设置CORS头部，允许前端调用
    response.setHeader('Access-Control-Allow-Credentials', true);
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    response.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');
    
    // 处理预检请求
    if (request.method === 'OPTIONS') {
      return response.status(200).end();
    }
    
    // 只允许POST请求
    if (request.method !== 'POST') {
      return response.status(405).json({ error: 'Method Not Allowed. Use POST.' });
    }
    
    try {
      const { prompt } = await request.json();
      
      if (!prompt) {
        return response.status(400).json({ error: 'Missing required field: prompt' });
      }
      
      console.log(`[AI Service] Received prompt: "${prompt.substring(0, 50)}${prompt.length > 50 ? '...' : ''}"`);
      
      // 模拟处理时间（1-2秒）
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));
      
      // 当前为模拟响应，下一步将集成Replicate API
      const mockResponse = {
        status: 'success',
        message: 'AI世界生成请求已成功接收（模拟模式）',
        mockData: {
          prompt: prompt,
          imageUrl: `https://placehold.co/600x400/1a1a2e/00ff9d/png?text=${encodeURIComponent(prompt.substring(0, 30))}`,
          timestamp: new Date().toISOString(),
          note: '此版本为模拟功能，真实AI生成将在配置Replicate API后启用。'
        }
      };
      
      return response.status(200).json(mockResponse);
      
    } catch (error) {
      console.error('[AI Service Error]:', error);
      return response.status(500).json({ 
        error: 'Internal Server Error', 
        details: error.message 
      });
    }
  }