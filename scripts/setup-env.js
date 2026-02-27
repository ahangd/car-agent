#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function setup() {
  console.log('\n🚗 新能源汽车推荐系统 - 环境配置向导\n');
  console.log('请按照提示输入您的配置信息：\n');

  const supabaseUrl = await question('Supabase URL: ');
  const supabaseAnonKey = await question('Supabase Anon Key: ');
  const difyApiKey = await question('Dify API Key (可选，按回车跳过): ');

  const envContent = `# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=${supabaseUrl}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${supabaseAnonKey}

# Dify API
${difyApiKey ? `DIFY_EV_AGENT=${difyApiKey}` : '# DIFY_EV_AGENT=your_dify_api_key_here'}
`;

  const envPath = path.join(process.cwd(), '.env.local');
  
  fs.writeFileSync(envPath, envContent);
  
  console.log('\n✅ 环境配置已保存到 .env.local');
  console.log('\n下一步：');
  console.log('1. 运行 pnpm dev 启动开发服务器');
  console.log('2. 访问 http://localhost:3000');
  console.log('3. 注册新账户并开始使用\n');
  
  rl.close();
}

setup().catch(error => {
  console.error('配置失败:', error);
  rl.close();
  process.exit(1);
});
