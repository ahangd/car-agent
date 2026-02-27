# 快速开始指南

## 🚀 5 分钟快速部署

### 步骤 1: 克隆并安装

```bash
# 安装依赖
pnpm install
```

### 步骤 2: 配置 Supabase

1. 访问 [supabase.com](https://supabase.com) 并创建账户
2. 创建新项目
3. 在项目设置中找到：
   - Project URL
   - Anon/Public Key

### 步骤 3: 运行配置向导

```bash
pnpm setup
```

按提示输入：
- Supabase URL
- Supabase Anon Key
- Dify API Key（可选）

### 步骤 4: 启动应用

```bash
pnpm dev
```

访问 http://localhost:3000

## ✅ 功能测试清单

### 1. 测试注册功能
- [ ] 点击"登录/注册"按钮
- [ ] 切换到"注册"标签
- [ ] 输入邮箱和密码（至少 6 位）
- [ ] 点击注册
- [ ] 检查邮箱验证邮件

### 2. 测试登录功能
- [ ] 验证邮箱后返回登录
- [ ] 输入注册的邮箱和密码
- [ ] 成功登录后按钮变为"开始寻找"

### 3. 测试访问控制
- [ ] 未登录时无法访问表单
- [ ] 登录后可以点击"开始寻找"
- [ ] 表单正常显示

### 4. 测试推荐功能
- [ ] 填写购车偏好表单
- [ ] 提交后进入对话界面
- [ ] AI 助手显示开场白
- [ ] 系统自动推送推荐信息

### 5. 测试对话功能
- [ ] 可以输入问题
- [ ] AI 回复正常显示
- [ ] 支持 Markdown 格式
- [ ] 思考过程可展开/收起

## 🔧 常见问题

### Q: 注册后没收到验证邮件？
A: 检查垃圾邮件文件夹，或在 Supabase 控制台中禁用邮箱验证（仅开发环境）

### Q: 登录后仍然无法访问表单？
A: 清除浏览器缓存和 cookies，重新登录

### Q: 推荐功能不工作？
A: 确保数据库中有车辆数据，检查 `/api/ev-models/recommend` 端点

### Q: Dify 对话不工作？
A: 检查 `.env.local` 中的 `DIFY_EV_AGENT` 配置是否正确

## 📝 环境变量说明

```env
# 必需 - Supabase 认证
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...

# 可选 - Dify AI 助手
DIFY_EV_AGENT=sk-xxx...
```

## 🎯 下一步

1. 查看 [SETUP.md](./SETUP.md) 了解详细配置
2. 自定义表单字段和推荐逻辑
3. 添加更多车辆数据
4. 配置生产环境部署

## 💡 提示

- 开发环境可以在 Supabase 中禁用邮箱验证
- 使用 `pnpm dev` 启动开发服务器会自动热重载
- 查看浏览器控制台获取详细错误信息
- 使用 Supabase Dashboard 查看用户和数据

## 🆘 需要帮助？

- 查看 [SETUP.md](./SETUP.md) 完整文档
- 检查 Supabase 控制台日志
- 查看浏览器开发者工具
- 检查终端错误信息
