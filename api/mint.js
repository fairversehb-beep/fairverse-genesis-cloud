// api/mint.js - 区块链铸币服务（预留，下一步配置）
export default async function handler(request, response) {
    response.setHeader('Access-Control-Allow-Origin', '*');
    
    if (request.method === 'OPTIONS') {
      return response.status(200).end();
    }
    
    if (request.method !== 'POST') {
      return response.status(405).json({ error: 'Method Not Allowed' });
    }
    
    try {
      return response.status(200).json({
        status: 'info',
        message: '区块链铸币服务已就绪，待配置',
        instructions: '下一步：1. 在Vercel环境变量中添加INFURA_RPC_URL和PRIVATE_KEY 2. 部署NFT合约地址 3. 取消注释本文件中的合约调用代码。',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      return response.status(500).json({ error: error.message });
    }
  }