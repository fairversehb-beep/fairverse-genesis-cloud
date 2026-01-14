// api/pinata.js - IPFS上传服务（预留，下一步配置）
export default async function handler(request, response) {
    response.setHeader('Access-Control-Allow-Origin', '*');
    
    if (request.method === 'OPTIONS') {
      return response.status(200).end();
    }
    
    return response.status(200).json({
      status: 'info',
      message: 'IPFS上传服务已就绪，待配置',
      instructions: '下一步：1. 在Vercel环境变量中添加PINATA_JWT 2. 取消注释本文件中的上传代码。',
      timestamp: new Date().toISOString()
    });
  }