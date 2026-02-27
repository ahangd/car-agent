#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('\n🔍 检查配置...\n');

const envPath = path.join(process.cwd(), '.env.local');
let hasErrors = false;

// 检查 .env.local 是否存在
if (!fs.existsSync(envPath)) {
  console.error('❌ .env.local 文件不存在');
  console.log('   运行 pnpm setup 创建配置文件\n');
  process.exit(1);
}

// 读取环境变量
const envContent = fs.readFileSync(envPath, 'utf-8');
const envVars = {};

envContent.split('\n').forEach(line => {
  const match = line.match(/^([^#=]+)=(.*)$/);
  if (match) {
    const key = match[1].trim();
    const value = match[2].trim();
    envVars[key] = value;
  }
});

// 检查必需的环境变量
const requiredVars = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY'
];

const optionalVars = [
  'DIFY_EV_AGENT'
];

console.log('必需配置：\n');

requiredVars.forEach(varName => {
  const value = envVars[varName];
  if (!value || value.includes('your_') || value.includes('here')) {
    console.error(`❌ ${varName}: 未配置或使用占位符`);
    hasErrors = true;
  } else {
    console.log(`✅ ${varName}: 已配置`);
  }
});

console.log('\n可选配置：\n');

optionalVars.forEach(varName => {
  const value = envVars[varName];
  if (!value || value.includes('your_') || value.includes('here')) {
    console.log(`⚠️  ${varName}: 未配置（可选）`);
  } else {
    console.log(`✅ ${varName}: 已配置`);
  }
});

// 检查 Supabase URL 格式
if (envVars.NEXT_PUBLIC_SUPABASE_URL) {
  const url = envVars.NEXT_PUBLIC_SUPABASE_URL;
  if (!url.startsWith('https://') || !url.includes('supabase.co')) {
    console.error('\n❌ Supabase URL 格式不正确');
    console.log('   应该类似: https://xxxxx.supabase.co');
    hasErrors = true;
  }
}

// 检查关键文件
console.log('\n文件检查：\n');

const criticalFiles = [
  'middleware.ts',
  'lib/supabase/client.ts',
  'lib/supabase/server.ts',
  'lib/supabase/middleware.ts',
  'components/auth-modal.tsx',
  'components/chatbot-modal.tsx'
];

criticalFiles.forEach(file => {
  const filePath = path.join(process.cwd(), file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file}`);
  } else {
    console.error(`❌ ${file} 不存在`);
    hasErrors = true;
  }
});

console.log('\n');

if (hasErrors) {
  console.error('❌ 配置检查失败，请修复上述问题\n');
  process.exit(1);
} else {
  console.log('✅ 配置检查通过！\n');
  console.log('下一步：');
  console.log('1. 运行 pnpm dev 启动开发服务器');
  console.log('2. 访问 http://localhost:3000');
  console.log('3. 注册新账户并测试功能\n');
}
