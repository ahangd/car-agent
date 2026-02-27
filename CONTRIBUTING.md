# 贡献指南

感谢你对本项目的关注！

## 📖 文档结构

本项目只保留两个核心文档：

1. **README.md** - 项目概览和快速开始
2. **DOCS.md** - 完整的功能说明、API 文档、测试指南

## 🔧 开发流程

### 1. Fork 项目
```bash
git clone https://github.com/your-username/project-name.git
cd project-name
```

### 2. 创建分支
```bash
git checkout -b feature/your-feature-name
```

### 3. 开发和测试
```bash
pnpm install
pnpm dev
```

### 4. 提交代码
```bash
git add .
git commit -m "feat: add your feature"
git push origin feature/your-feature-name
```

### 5. 创建 Pull Request

## 📝 代码规范

- 使用 TypeScript
- 遵循 ESLint 规则
- 组件使用函数式写法
- 添加必要的注释

## 🧪 测试要求

提交 PR 前请确保：
- [ ] 代码通过 ESLint 检查
- [ ] 功能测试通过
- [ ] 没有 TypeScript 错误
- [ ] 更新相关文档

## 💡 提交规范

使用语义化提交信息：

- `feat:` 新功能
- `fix:` 修复 bug
- `docs:` 文档更新
- `style:` 代码格式调整
- `refactor:` 代码重构
- `test:` 测试相关
- `chore:` 构建/工具相关

示例：
```
feat: add conversation history feature
fix: resolve login state persistence issue
docs: update API documentation
```

## 🐛 报告问题

提交 Issue 时请包含：
1. 问题描述
2. 复现步骤
3. 预期行为
4. 实际行为
5. 环境信息（浏览器、Node 版本等）
6. 截图（如适用）

## 📞 联系方式

如有问题，欢迎通过 Issue 或 Discussion 联系我们。

感谢你的贡献！🎉
