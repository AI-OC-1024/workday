# 工作日计算系统 - H2数据库版本快速启动指南

## 系统要求

### 必需软件
- **Java 17+** - 运行Spring Boot后端
- **Node.js 16+** - 运行React前端
- **Maven 3.6+** - 构建Java项目

### 检查环境
在命令行中运行以下命令检查环境：
```bash
java -version
node -version  
npm -version
mvn -version
```

## 快速启动

### 方法一：使用批处理脚本（推荐）

1. **启动后端服务**
   ```bash
   # 双击运行或在命令行执行
   start-backend.bat
   ```
   
2. **启动前端服务**（新开一个命令行窗口）
   ```bash
   # 双击运行或在命令行执行  
   start-frontend.bat
   ```

### 方法二：手动启动

1. **启动后端**
   ```bash
   cd backend
   mvn spring-boot:run
   ```

2. **启动前端**（新开命令行窗口）
   ```bash
   cd frontend
   npm install
   npm start
   ```

## 访问地址

启动成功后，可以通过以下地址访问：

- **前端应用**: http://localhost:3000
- **后端API**: http://localhost:8080/api
- **H2数据库控制台**: http://localhost:8080/api/h2-console
- **API文档**: http://localhost:8080/api/swagger-ui.html

## H2数据库连接信息

访问H2控制台时使用以下连接信息：
- **JDBC URL**: `jdbc:h2:mem:workday_calculator`
- **用户名**: `sa`
- **密码**: （留空）
- **驱动**: `org.h2.Driver`

## 测试API

### 1. 获取城市列表
```bash
curl http://localhost:8080/api/workday/cities
```

### 2. 计算工作日
```bash
curl -X POST http://localhost:8080/api/workday/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "startDate": "2024-01-01",
    "days": 10,
    "dateType": "WORKDAY",
    "skipHoliday": true,
    "cityCode": "BJ"
  }'
```

### 3. 判断是否为工作日
```bash
curl "http://localhost:8080/api/workday/isWorkday?date=2024-01-01&cityCode=BJ"
```

### 4. 获取节假日列表
```bash
curl "http://localhost:8080/api/workday/holidays/BJ?year=2024"
```

## 功能特性

- ✅ **H2内存数据库** - 无需安装PostgreSQL
- ✅ **自动初始化数据** - 预置2024年节假日数据
- ✅ **多城市支持** - 北京、上海、广州等8个城市
- ✅ **工作日计算** - 支持自然日和工作日计算
- ✅ **节假日管理** - 查看和管理节假日信息
- ✅ **响应式界面** - 支持桌面和移动设备

## 常见问题

### Q: 启动后端时出现端口占用错误
A: 修改 `backend/src/main/resources/application.yml` 中的端口号：
```yaml
server:
  port: 8081  # 改为其他端口
```

### Q: 前端无法连接后端
A: 检查 `frontend/package.json` 中的代理设置：
```json
"proxy": "http://localhost:8080"
```

### Q: H2控制台无法访问
A: 确保后端已启动，访问 http://localhost:8080/api/h2-console

### Q: 数据丢失问题
A: H2内存数据库重启后数据会丢失，这是正常现象。如需持久化，可切换到PostgreSQL。

## 开发说明

### 修改数据
- 节假日数据在 `backend/src/main/resources/data.sql`
- 数据库配置在 `backend/src/main/resources/application.yml`

### 添加新城市
1. 在 `data.sql` 中添加城市记录
2. 为新城市添加对应的节假日数据

### 切换到PostgreSQL
1. 修改 `application.yml` 中的数据源配置
2. 注释掉H2相关配置
3. 运行 `sql/init.sql` 初始化PostgreSQL数据库

## 项目结构

```
workday-calculator/
├── backend/           # Spring Boot后端
├── frontend/          # React前端  
├── sql/              # PostgreSQL脚本
├── docs/             # 项目文档
├── start-backend.bat # 后端启动脚本
└── start-frontend.bat# 前端启动脚本
```

## 技术支持

如遇问题，请检查：
1. Java和Node.js版本是否符合要求
2. 端口是否被占用
3. 网络连接是否正常
4. 查看控制台错误信息
