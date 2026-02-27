# 新能源汽车智能推荐系统

基于 AI 的新能源汽车推荐和咨询平台，集成 Supabase 认证、Dify Agent 对话、飞书通知等功能。

## 🚀 快速开始

```bash
# 安装依赖
pnpm install

# 配置环境变量（参考下方）
cp .env.example .env.local

# 推送数据库 schema
pnpm drizzle-kit push

# 启动开发服务器
pnpm dev
```

访问 http://localhost:3000

## 📋 环境变量配置

### .env.local
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_key
DIFY_EV_AGENT=your_dify_agent_id
```

### .env
```env
DATABASE_URL=your_postgresql_url
DIFY_EV_AGENT=your_dify_agent_id
```

## ✨ 核心功能

- 🔐 **用户认证** - Supabase Auth 集成，支持邮箱登录
- 🚗 **智能推荐** - 根据用户需求推荐合适的新能源汽车
- 🤖 **AI 对话** - Dify Agent 提供专业的购车咨询
- 💬 **对话历史** - 自动保存对话，支持查看和切换历史记录
- 📱 **飞书通知** - 预约试驾信息自动发送到飞书群
- 🎨 **现代 UI** - 基于 Tailwind CSS 和 Radix UI 的精美界面

## 📚 文档

- **[完整文档](./DOCS.md)** - 详细的功能说明、API 文档、测试指南
- **[数据库迁移](./migrations/)** - 数据库表结构和迁移脚本

## 🛠️ 技术栈

- **前端**: Next.js 15, React 19, TypeScript
- **UI**: Tailwind CSS, Radix UI, Lucide Icons
- **认证**: Supabase Auth
- **数据库**: PostgreSQL (Supabase)
- **ORM**: Drizzle ORM
- **AI**: Dify Agent
- **通知**: 飞书 Webhook

## 📦 项目结构

```
├── app/                    # Next.js App Router
│   ├── api/               # API 路由
│   │   ├── conversations/ # 对话历史 API
│   │   ├── dify/         # Dify Agent API
│   │   ├── ev-models/    # 车辆数据 API
│   │   └── feishu/       # 飞书集成 API
│   ├── ev/               # 车辆详情页面
│   └── page.tsx          # 首页
├── components/            # React 组件
│   ├── ui/               # UI 基础组件
│   ├── auth-modal.tsx    # 登录注册模态框
│   ├── chatbot-modal.tsx # AI 对话模态框
│   └── ...
├── lib/                   # 工具库
│   └── supabase/         # Supabase 客户端配置
├── src/db/               # 数据库配置
│   ├── index.ts          # Drizzle 实例
│   └── schema.ts         # 数据库表结构
├── migrations/           # 数据库迁移脚本
└── DOCS.md              # 完整文档
```

## 🧪 测试

查看 [DOCS.md](./DOCS.md#测试指南) 了解完整的测试流程。

### 快速测试
1. 注册/登录
2. 填写购车需求表单
3. 查看 AI 推荐结果
4. 与 AI 助手对话
5. 查看历史记录
6. 预约试驾

## 🔧 开发命令

```bash
# 开发
pnpm dev

# 构建
pnpm build

# 启动生产服务器
pnpm start

# 代码检查
pnpm lint

# 数据库管理
pnpm drizzle-kit push      # 推送 schema 变更
pnpm drizzle-kit studio    # 打开数据库管理界面
```

## 📝 API 端点

### 车辆相关
- `GET /api/ev-models` - 获取车辆列表
- `GET /api/ev-models/[id]` - 获取车辆详情
- `POST /api/ev-models/recommend` - 获取推荐车辆

### 对话相关
- `GET /api/conversations?userId={id}` - 获取对话历史
- `POST /api/conversations` - 保存对话
- `DELETE /api/conversations?id={id}` - 删除对话
- `POST /api/dify/chat` - 发送消息到 AI
- `GET /api/dify/parameters` - 获取表单参数

### 飞书相关
- `POST /api/feishu/test-drive` - 发送试驾预约

## 🐛 故障排查

常见问题和解决方案请查看 [DOCS.md](./DOCS.md#故障排查)

## 📄 许可证

MIT

## 👥 贡献

欢迎提交 Issue 和 Pull Request！

---

**最后更新**: 2024年12月27日
