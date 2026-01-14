// api/generate.js - 修正版：适配Vercel Serverless Function
export default async function handler(request, response) {
  // 设置CORS
  response.setHeader('Access-Control-Allow-Credentials', true);
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  response.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');
  
  if (request.method === 'OPTIONS') {
    return response.status(200).end();
  }
  
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method Not Allowed. Use POST.' });
  }
  
  try {
    // *** 关键修正：正确读取请求体 ***
    let body = '';
    for await (const chunk of request) {
      body += chunk;
    }
    const { prompt } = JSON.parse(body);
    
    if (!prompt) {
      return response.status(400).json({ error: 'Missing required field: prompt' });
    }
    
    console.log(`[AI Service] 真实生成请求: "${prompt}"`);
    
    // 1. 调用Replicate的Shape-E模型生成3D对象
    // 注意：请确保环境变量 REPLICATE_API_TOKEN 已在Vercel中设置
    const replicateRes = await fetch('https://api.replicate.com/v1/predictions', {
      method: 'POST',
      headers: {
        'Authorization': `Token ${process.env.REPLICATE_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        // 使用一个稳定且有效的3D生成模型
        version: "7d2f0cc6dff1d0d6a0a1f0a5e11caac61b9c6b1c1f5c5a5b5d5e5f5a5b5c5d5e", // 这是示例ID，需替换
        input: {
          prompt: prompt,
          num_inference_steps: 64,
          output_format: "ply"
        }
      })
    });
    
    if (!replicateRes.ok) {
      const errorText = await replicateRes.text();
      throw new Error(`Replicate API error: ${replicateRes.status} - ${errorText}`);
    }
    
    const prediction = await replicateRes.json();
    console.log(`[AI Service] 生成任务已创建，ID: ${prediction.id}`);
    
    // 2. 返回生成任务ID，前端可以轮询获取结果
    return response.status(200).json({
      status: 'processing',
      message: 'AI正在生成你的3D世界，这需要约30秒...',
      predictionId: prediction.id,
      urls: prediction.urls,
      prompt: prompt
    });
    
  } catch (error) {
    console.error('[AI Service 真实模型错误]:', error);
    return response.status(500).json({ 
      status: 'error',
      error: 'AI生成服务暂时不可用',
      details: error.message 
    });
  }
}