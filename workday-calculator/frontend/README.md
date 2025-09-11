# 工作日计算系统 - 前端

基于 React + TypeScript + Vite 构建的现代化工作日计算系统前端应用。

## 技术栈

- **React 18** - 用户界面库
- **TypeScript** - 类型安全的 JavaScript
- **Vite** - 快速构建工具
- **Tailwind CSS** - 实用优先的 CSS 框架
- **Ant Design** - 企业级 UI 组件库
- **ESLint** - 代码质量检查
- **Axios** - HTTP 客户端

## 功能特性

### 工作日计算
- 支持四个输入参数：
  - 起始日期
  - 天数
  - 日期类型（自然日/工作日）
  - 遇到公共假期是否顺延
- 实时计算结束日期
- 显示详细的计算结果

### 节假日管理
- 支持多城市节假日政策
- 节假日的增删改查
- 区分节假日和补班日
- 按年份和城市筛选

## 项目结构

```
src/
├── components/          # React 组件
│   ├── WorkdayCalculator.tsx    # 工作日计算组件
│   ├── CalculationResult.tsx    # 计算结果展示组件
│   └── HolidayManagement.tsx    # 节假日管理组件
├── services/           # API 服务层
│   └── api.ts         # 后端接口调用
├── types/             # TypeScript 类型定义
│   └── index.ts       # 数据类型接口
├── App.tsx            # 主应用组件
├── main.tsx           # 应用入口点
└── index.css          # 全局样式
```

## 开发指南

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

应用将在 http://localhost:3000 启动

### 构建生产版本

```bash
npm run build
```

### 代码检查

```bash
npm run lint
```

### 代码格式化

```bash
npm run lint:fix
```

## API 接口

前端通过以下 API 与后端通信：

- `GET /api/workday/cities` - 获取城市列表
- `GET /api/workday/holidays/{cityCode}?year={year}` - 获取节假日
- `POST /api/workday/calculate` - 计算工作日
- `POST /api/workday/holidays` - 添加节假日
- `PUT /api/workday/holidays/{id}` - 更新节假日
- `DELETE /api/workday/holidays/{id}` - 删除节假日

## 部署

### Docker 部署

```bash
docker build -t workday-frontend .
docker run -p 80:80 workday-frontend
```

### 环境配置

开发环境下，Vite 会自动代理 `/api` 请求到 `http://localhost:8080`。

生产环境下，nginx 会将 API 请求代理到后端服务。

## 浏览器支持

- Chrome >= 87
- Firefox >= 78
- Safari >= 14
- Edge >= 88
