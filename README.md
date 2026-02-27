# 新能源汽车智能推荐系统

基于 AI 的新能源汽车推荐平台，集成用户认证、个性化推荐和智能对话功能。

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 配置环境变量

运行配置向导：

```bash
pnpm setup
```

或手动编辑 `.env.local` 文件：

```env
NEXT_PUBLIC_SUPABASE_URL=你的_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的_supabase_anon_key
DIFY_EV_AGENT=你的_dify_api_key
```

### 3. 启动开发服务器

```bash
pnpm dev
```

访问 [http://localhost:3000](http://localhost:3000) 查看应用。

## 主要功能

- ✅ 用户注册和登录（Supabase 认证）
- ✅ 访问控制（未登录无法使用表单）
- ✅ 个性化购车偏好表单
- ✅ AI 智能对话助手
- ✅ 根据偏好自动推荐车辆
- ✅ 实时流式对话

## 技术栈

- **框架**: Next.js 15 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **认证**: Supabase Auth
- **数据库**: PostgreSQL + Drizzle ORM
- **AI**: Dify Agent

## 详细文档

查看 [SETUP.md](./SETUP.md) 获取完整的设置和使用指南。

## 项目结构

```
├── app/
│   ├── api/              # API 路由
│   │   ├── dify/         # Dify 集成
│   │   └── ev-models/    # 车辆数据 API
│   ├── ev/               # 车辆详情页
│   └── page.tsx          # 首页
├── components/           # React 组件
│   ├── auth-modal.tsx    # 登录/注册模态框
│   ├── chatbot-modal.tsx # AI 对话界面
│   └── ui/               # UI 组件库
├── lib/
│   └── supabase/         # Supabase 客户端配置
├── src/db/               # 数据库配置
└── middleware.ts         # 路由保护中间件
```

## 开发说明

### 认证流程

1. 用户访问首页
2. 点击"登录/注册"打开认证模态框
3. 注册后需验证邮箱
4. 登录成功后可访问表单和对话功能

### 推荐流程

1. 用户填写购车偏好表单
2. 提交后切换到对话界面
3. 系统自动调用推荐 API
4. AI 助手根据推荐结果与用户对话

## License

MIT
