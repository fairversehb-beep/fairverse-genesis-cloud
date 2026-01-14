// api/check-status.js - 检查AI生成状态
export default async function handler(request, response) {
    response.setHeader('Access-Control-Allow-Origin', '*');
    
    if (request.method === 'OPTIONS') {
      return response.status(200).end();
    }
    
    if (request.method !== 'GET') {
      return response.status(405).json({ error: 'Method Not Allowed' });
    }
    
    const { id } = request.query;
    if (!id) {
      return response.status(400).json({ error: 'Missing prediction ID' });
    }
    
    try {
      const statusRes = await fetch(`https://api.replicate.com/v1/predictions/${id}`, {
        headers: {
          'Authorization': `Token ${process.env.REPLICATE_API_TOKEN}`,
          'Content-Type': 'application/json',
        },
      });
      
      const prediction = await statusRes.json();
      
      if (prediction.status === 'succeeded') {
        // 生成成功，返回3D文件地址
        return response.status(200).json({
          status: 'succeeded',
          output: prediction.output,
          prompt: prediction.input.prompt
        });
      } else if (prediction.status === 'failed') {
        return response.status(200).json({
          status: 'failed',
          error: prediction.error || '生成失败'
        });
      } else {
        // 仍在处理中
        return response.status(200).json({
          status: prediction.status, // 'processing', 'starting', etc.
          message: 'AI模型正在工作中...'
        });
      }
    } catch (error) {
      console.error('[状态检查错误]:', error);
      return response.status(500).json({ 
        error: '检查状态失败',
        details: error.message 
      });
    }
  }