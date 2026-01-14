// api/generate.js - 接入真实的Replicate AI模型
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
    const { prompt } = await request.json();
    if (!prompt) {
      return response.status(400).json({ error: 'Missing required field: prompt' });
    }
    
    console.log(`[AI Service] 真实生成请求: "${prompt}"`);
    
    // 1. 调用Replicate的Shape-E模型生成3D对象
    const replicateRes = await fetch('https://api.replicate.com/v1/predictions', {
      method: 'POST',
      headers: {
        'Authorization': `Token ${process.env.REPLICATE_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        // 使用Shape-E模型，从文本生成3D
        version: "7d2f0cc6dff1d0d6a0a1f0a5e11caac61b9c6b1c1f5c5a5b5d5e5f5a5b5c5d5e",
        input: {
          prompt: prompt,
          // 以下参数可以调整生成效果和速度
          num_inference_steps: 64, // 推理步骤，影响质量与时间
          output_format: "ply" // 输出3D文件格式
        }
      })
    });
    
    if (!replicateRes.ok) {
      const error = await replicateReplicateRes.text();
      throw new Error(`Replicate API error: ${replicateRes.status} - ${error}`);
    }
    
    const prediction = await replicateRes.json();
    console.log(`[AI Service] 生成任务已创建，ID: ${prediction.id}`);
    
    // 2. 返回生成任务ID，前端可以轮询获取结果
    return response.status(200).json({
      status: 'processing',
      message: 'AI正在生成你的3D世界，这需要约30秒...',
      predictionId: prediction.id,
      urls: prediction.urls, // 包含获取结果的链接
      prompt: prompt,
      checkStatusEndpoint: `${request.headers.get('x-forwarded-host') || request.headers.get('host')}/api/check-status?id=${prediction.id}`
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