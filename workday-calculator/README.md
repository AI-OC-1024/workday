# 工作日计算和维护系统

一个基于React + Spring Boot + PostgreSQL的工作日计算和维护Web应用。

## 项目概述

本系统提供工作日计算功能，支持不同城市的节假日政策维护，并提供RESTful API接口进行日期计算。

## 技术栈

- **前端**: React.js 18+ + Ant Design
- **后端**: Spring Boot 3.0+ + Spring Data JPA
- **数据库**: PostgreSQL 14+
- **构建工具**: Maven (后端) + npm/yarn (前端)

## 项目结构

```
workday-calculator/
├── backend/                 # Spring Boot后端
│   ├── src/main/java/
│   ├── src/main/resources/
│   └── pom.xml
├── frontend/                # React前端
│   ├── src/
│   ├── public/
│   └── package.json
├── docs/                    # 项目文档
├── sql/                     # 数据库脚本
└── README.md
```

## 快速开始

### 环境要求

- Java 17+
- Node.js 16+
- PostgreSQL 14+
- Maven 3.6+

### 后端启动

```bash
cd backend
mvn spring-boot:run
```

### 前端启动

```bash
cd frontend
npm install
npm start
```

## 核心功能

1. **工作日定义**: 除法定节假日和周末外的日子（不包含补班日）
2. **节假日维护**: 支持不同城市节假日政策的维护和调整
3. **日期计算**: 提供RESTful接口计算目标日期
4. **用户界面**: 直观的Web界面进行节假日管理和日期计算

## API接口

### 日期计算接口

```
POST /api/workday/calculate
```

**请求参数:**
- `startDate`: 起始日期 (yyyy-MM-dd)
- `days`: 天数
- `dateType`: 日期类型 (NATURAL/WORKDAY)
- `skipHoliday`: 遇到节假日是否顺延 (true/false)

**响应:**
```json
{
  "endDate": "2024-01-15",
  "actualDays": 10,
  "skippedHolidays": ["2024-01-01", "2024-01-13"]
}
```

## 文档

- [需求文档](docs/requirements.md)
- [技术文档](docs/technical.md)
- [零基础需求分析](docs/beginner-analysis.md)
- [API文档](docs/api.md)

## 许可证

MIT License
