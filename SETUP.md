# 新能源汽车推荐系统 - 设置指南

## 功能概述

本系统实现了以下功能：

1. **用户认证系统**
   - 用户注册和登录（基于 Supabase）
   - 邮箱验证
   - 会话管理

2. **访问控制**
   - 未登录用户无法访问表单和对话功能
   - 必须登录后才能使用 AI 助手
   - 自动路由保护

3. **智能推荐**
   - 根据用户偏好推荐车辆
   - Agent 自动推送相关车辆信息
   - 个性化对话体验

## 环境配置

### 1. Supabase 设置

1. 访问 [Supabase](https://supabase.com) 并创建新项目
2. 在项目设置中找到 API 配置
3. 复制以下信息到 `.env.local` 文件：

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=你的_supabase_项目_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的_supabase_anon_key

# Dify API (如果已有)
DIFY_EV_AGENT=你的_dify_api_key
```

### 2. Supabase 认证配置

在 Supabase 控制台中：

1. 进入 **Authentication** > **Providers**
2. 启用 **Email** 认证
3. 配置邮件模板（可选）
4. 设置重定向 URL：
   - 开发环境：`http://localhost:3000`
   - 生产环境：你的域名

### 3. 数据库配置

确保你的数据库中已经有 `ev_models` 表，包含以下字段：
- brand（品牌）
- model（型号）
- variant（变体）
- bodyType（车身类型）
- priceMin/priceMax（价格范围）
- rangeKm（续航里程）
- powerType（动力类型）
- 等等...

## 安装和运行

### 1. 安装依赖

```bash
pnpm install
```

### 2. 配置环境变量

编辑 `.env.local` 文件，填入你的 Supabase 配置信息。

### 3. 运行开发服务器

```bash
pnpm dev
```

访问 `http://localhost:3000` 查看应用。

## 使用流程

### 用户注册/登录

1. 用户访问首页
2. 点击"登录/注册"按钮
3. 填写邮箱和密码
4. 注册后需要验证邮箱（检查收件箱）
5. 验证后即可登录

### 使用 AI 助手

1. 登录后点击"开始寻找"
2. 填写购车偏好表单：
   - 预算范围
   - 车身类型
   - 续航需求
   - 动力类型
   - 其他偏好
3. 提交表单后进入对话界面
4. AI 助手会根据你的偏好自动推荐车辆
5. 可以继续提问获取更多信息

## 技术架构

### 前端
- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS
- Supabase Client

### 后端
- Next.js API Routes
- Supabase Auth
- Drizzle ORM
- PostgreSQL

### 认证流程
1. 客户端使用 `@supabase/ssr` 管理会话
2. Middleware 保护需要认证的路由
3. Server Components 使用 Server Client
4. Client Components 使用 Browser Client

## API 端点

### 认证相关
- 由 Supabase SDK 自动处理

### 车辆推荐
- `POST /api/ev-models/recommend` - 根据偏好推荐车辆

### Dify 集成
- `POST /api/dify/chat` - 与 AI 助手对话
- `GET /api/dify/parameters` - 获取表单参数

## 安全注意事项

1. **环境变量**
   - 永远不要提交 `.env.local` 到版本控制
   - 使用 `NEXT_PUBLIC_` 前缀的变量会暴露给客户端

2. **API 密钥**
   - Supabase Anon Key 是安全的，可以在客户端使用
   - Service Role Key 永远不要暴露给客户端

3. **Row Level Security (RLS)**
   - 在 Supabase 中为敏感表启用 RLS
   - 配置适当的访问策略

## 故障排除

### 登录失败
- 检查 Supabase URL 和 API Key 是否正确
- 确认邮箱已验证
- 查看浏览器控制台错误信息

### 无法访问表单
- 确认已登录
- 检查 middleware 配置
- 清除浏览器缓存和 cookies

### 推荐功能不工作
- 确认数据库中有车辆数据
- 检查 API 路由日志
- 验证表单数据格式

## 下一步优化

1. 添加社交登录（Google, GitHub 等）
2. 实现密码重置功能
3. 添加用户个人资料页面
4. 保存用户的收藏车辆
5. 添加对话历史记录
6. 实现更复杂的推荐算法

## 支持

如有问题，请查看：
- [Supabase 文档](https://supabase.com/docs)
- [Next.js 文档](https://nextjs.org/docs)
- [Dify 文档](https://docs.dify.ai)
