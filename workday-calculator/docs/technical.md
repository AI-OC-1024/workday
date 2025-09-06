# 工作日计算系统技术文档

## 1. 系统架构

### 1.1 整体架构
本系统采用前后端分离的架构设计，包含以下主要组件：

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React前端     │    │  Spring Boot    │    │   PostgreSQL    │
│   (端口3000)    │◄──►│    后端API      │◄──►│     数据库      │
│                 │    │   (端口8080)    │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### 1.2 技术栈选择

#### 1.2.1 后端技术栈
- **Spring Boot 3.2.0**: 提供快速开发框架和自动配置
- **Spring Data JPA**: 简化数据访问层开发
- **PostgreSQL**: 关系型数据库，支持复杂查询和事务
- **SpringDoc OpenAPI**: 自动生成API文档
- **Maven**: 项目构建和依赖管理

#### 1.2.2 前端技术栈
- **React 18**: 现代化前端框架，组件化开发
- **Ant Design**: 企业级UI组件库
- **Axios**: HTTP客户端，处理API调用
- **Day.js**: 轻量级日期处理库
- **npm**: 包管理和构建工具

### 1.3 项目结构

```
workday-calculator/
├── backend/                    # Spring Boot后端
│   ├── src/main/java/com/workday/
│   │   ├── controller/         # REST控制器
│   │   ├── service/           # 业务逻辑层
│   │   ├── repository/        # 数据访问层
│   │   ├── entity/            # JPA实体类
│   │   ├── dto/               # 数据传输对象
│   │   └── WorkdayCalculatorApplication.java
│   ├── src/main/resources/
│   │   └── application.yml    # 配置文件
│   └── pom.xml               # Maven配置
├── frontend/                  # React前端
│   ├── src/
│   │   ├── components/       # React组件
│   │   ├── services/         # API服务
│   │   ├── utils/            # 工具函数
│   │   ├── App.js            # 主应用组件
│   │   └── index.js          # 应用入口
│   ├── public/               # 静态资源
│   └── package.json          # npm配置
├── sql/                      # 数据库脚本
│   └── init.sql              # 初始化脚本
└── docs/                     # 项目文档
```

## 2. 数据库设计

### 2.1 数据库选择
选择PostgreSQL作为数据库的原因：
- 支持复杂的日期时间操作
- 优秀的JSON数据类型支持
- 强大的索引和查询优化
- 开源且稳定可靠

### 2.2 表结构设计

#### 2.2.1 城市表 (cities)
```sql
CREATE TABLE cities (
    id SERIAL PRIMARY KEY,
    city_code VARCHAR(10) UNIQUE NOT NULL,
    city_name VARCHAR(100) NOT NULL,
    province VARCHAR(50) NOT NULL,
    country VARCHAR(50) DEFAULT '中国',
    timezone VARCHAR(50) DEFAULT 'Asia/Shanghai',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 2.2.2 节假日类型表 (holiday_types)
```sql
CREATE TABLE holiday_types (
    id SERIAL PRIMARY KEY,
    type_code VARCHAR(20) UNIQUE NOT NULL,
    type_name VARCHAR(50) NOT NULL,
    description TEXT,
    is_national BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 2.2.3 节假日表 (holidays)
```sql
CREATE TABLE holidays (
    id SERIAL PRIMARY KEY,
    city_id INTEGER REFERENCES cities(id),
    holiday_type_id INTEGER REFERENCES holiday_types(id),
    holiday_date DATE NOT NULL,
    holiday_name VARCHAR(100) NOT NULL,
    is_workday BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    year INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(city_id, holiday_date)
);
```

#### 2.2.4 计算日志表 (calculation_logs)
```sql
CREATE TABLE calculation_logs (
    id SERIAL PRIMARY KEY,
    city_id INTEGER REFERENCES cities(id),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    days_requested INTEGER NOT NULL,
    date_type VARCHAR(20) NOT NULL,
    skip_holiday BOOLEAN NOT NULL,
    actual_days INTEGER NOT NULL,
    skipped_holidays TEXT,
    calculation_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    client_ip VARCHAR(45)
);
```

### 2.3 索引设计
```sql
-- 提高查询性能的关键索引
CREATE INDEX idx_holidays_city_date ON holidays(city_id, holiday_date);
CREATE INDEX idx_holidays_year ON holidays(year);
CREATE INDEX idx_calculation_logs_date ON calculation_logs(calculation_time);
CREATE INDEX idx_cities_code ON cities(city_code);
```

## 3. 后端实现

### 3.1 核心算法

#### 3.1.1 工作日计算算法
```java
private DateCalculationResponse calculateWorkdays(LocalDate startDate, Integer days, 
                                                 String cityCode, Boolean skipHoliday) {
    LocalDate currentDate = startDate;
    int workdaysAdded = 0;
    int actualDays = 0;
    
    // 获取节假日数据
    Set<LocalDate> holidayDates = getHolidayDates(cityCode, startDate, estimatedEndDate);
    Set<LocalDate> compensationWorkdays = getCompensationWorkdays(cityCode, startDate, estimatedEndDate);
    
    while (workdaysAdded < days) {
        currentDate = currentDate.plusDays(1);
        actualDays++;
        
        boolean isWeekend = isWeekend(currentDate);
        boolean isHoliday = holidayDates.contains(currentDate);
        boolean isCompensationWorkday = compensationWorkdays.contains(currentDate);
        
        // 工作日判断逻辑
        boolean isWorkday = !isWeekend && !isHoliday || isCompensationWorkday;
        
        if (isWorkday) {
            workdaysAdded++;
        } else if (!skipHoliday && isHoliday) {
            break; // 不顺延且遇到节假日，停止计算
        }
    }
    
    return new DateCalculationResponse(currentDate, actualDays, skippedHolidays, skippedWeekends);
}
```

#### 3.1.2 工作日判断算法
```java
public boolean isWorkday(LocalDate date, String cityCode) {
    // 1. 检查是否为周末
    if (isWeekend(date)) {
        // 检查是否为补班日
        return isCompensationWorkday(date, cityCode);
    }
    
    // 2. 检查是否为节假日
    return !isHoliday(date, cityCode);
}
```

### 3.2 API设计

#### 3.2.1 RESTful接口规范
- 使用标准HTTP方法（GET, POST, PUT, DELETE）
- 统一的响应格式
- 合理的HTTP状态码
- 详细的错误信息

#### 3.2.2 数据传输对象（DTO）
```java
public class DateCalculationRequest {
    @NotNull(message = "起始日期不能为空")
    private LocalDate startDate;
    
    @NotNull @Positive
    private Integer days;
    
    @NotNull
    private DateType dateType;
    
    @NotNull
    private Boolean skipHoliday;
    
    private String cityCode = "BJ";
}
```

### 3.3 数据访问层

#### 3.3.1 Repository接口设计
```java
@Repository
public interface HolidayRepository extends JpaRepository<Holiday, Long> {
    
    @Query("SELECT h FROM Holiday h WHERE h.city.cityCode = :cityCode " +
           "AND h.holidayDate BETWEEN :startDate AND :endDate " +
           "AND h.isActive = true")
    List<Holiday> findHolidaysByCityAndDateRange(@Param("cityCode") String cityCode,
                                                 @Param("startDate") LocalDate startDate,
                                                 @Param("endDate") LocalDate endDate);
}
```

### 3.4 异常处理
```java
@ControllerAdvice
public class GlobalExceptionHandler {
    
    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<ErrorResponse> handleValidationException(ValidationException e) {
        return ResponseEntity.badRequest()
                .body(new ErrorResponse("参数验证失败", e.getMessage()));
    }
    
    @ExceptionHandler(CityNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleCityNotFound(CityNotFoundException e) {
        return ResponseEntity.notFound()
                .body(new ErrorResponse("城市不存在", e.getMessage()));
    }
}
```

## 4. 前端实现

### 4.1 组件架构

#### 4.1.1 主要组件结构
```
App.js                          # 主应用组件
├── DateCalculator              # 日期计算组件
│   ├── CalculationForm         # 计算表单
│   └── ResultDisplay           # 结果显示
└── HolidayManager              # 节假日管理组件
    ├── HolidayList             # 节假日列表
    └── HolidayEditor           # 节假日编辑器
```

#### 4.1.2 状态管理
使用React Hooks进行状态管理：
```javascript
const [cities, setCities] = useState([]);
const [holidays, setHolidays] = useState([]);
const [result, setResult] = useState(null);
const [loading, setLoading] = useState(false);
```

### 4.2 API调用

#### 4.2.1 Axios配置
```javascript
// api/client.js
import axios from 'axios';

const apiClient = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器
apiClient.interceptors.request.use(config => {
  console.log('API Request:', config);
  return config;
});

// 响应拦截器
apiClient.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);
```

#### 4.2.2 API服务封装
```javascript
// services/workdayService.js
export const workdayService = {
  calculateDate: (request) => 
    apiClient.post('/workday/calculate', request),
    
  getCities: () => 
    apiClient.get('/workday/cities'),
    
  getHolidays: (cityCode, year) => 
    apiClient.get(`/workday/holidays/${cityCode}?year=${year}`),
    
  isWorkday: (date, cityCode) => 
    apiClient.get(`/workday/isWorkday?date=${date}&cityCode=${cityCode}`)
};
```

### 4.3 用户界面设计

#### 4.3.1 响应式设计
使用Ant Design的栅格系统实现响应式布局：
```javascript
<Row gutter={[24, 24]}>
  <Col xs={24} lg={12}>
    <Card title="日期计算">
      {/* 计算表单 */}
    </Card>
  </Col>
  <Col xs={24} lg={12}>
    <Card title="节假日管理">
      {/* 节假日列表 */}
    </Card>
  </Col>
</Row>
```

#### 4.3.2 表单验证
```javascript
<Form.Item
  label="天数"
  name="days"
  rules={[
    { required: true, message: '请输入天数' },
    { type: 'number', min: 1, max: 365, message: '天数必须在1-365之间' }
  ]}
>
  <InputNumber style={{ width: '100%' }} />
</Form.Item>
```

## 5. 部署架构

### 5.1 开发环境
```yaml
# docker-compose.yml
version: '3.8'
services:
  postgres:
    image: postgres:14
    environment:
      POSTGRES_DB: workday_calculator
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./sql/init.sql:/docker-entrypoint-initdb.d/init.sql

  backend:
    build: ./backend
    ports:
      - "8080:8080"
    depends_on:
      - postgres
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/workday_calculator

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend

volumes:
  postgres_data:
```

### 5.2 生产环境

#### 5.2.1 服务器配置
- **应用服务器**: Nginx + Spring Boot
- **数据库服务器**: PostgreSQL 14+
- **负载均衡**: Nginx反向代理
- **监控**: Prometheus + Grafana

#### 5.2.2 部署脚本
```bash
#!/bin/bash
# deploy.sh

# 构建后端
cd backend
mvn clean package -DskipTests
docker build -t workday-backend .

# 构建前端
cd ../frontend
npm run build
docker build -t workday-frontend .

# 部署
docker-compose -f docker-compose.prod.yml up -d
```

## 6. 性能优化

### 6.1 数据库优化

#### 6.1.1 查询优化
- 使用合适的索引
- 避免N+1查询问题
- 使用连接查询替代多次查询

#### 6.1.2 连接池配置
```yaml
spring:
  datasource:
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      connection-timeout: 30000
      idle-timeout: 600000
      max-lifetime: 1800000
```

### 6.2 缓存策略

#### 6.2.1 应用级缓存
```java
@Service
@EnableCaching
public class HolidayService {
    
    @Cacheable(value = "holidays", key = "#cityCode + '_' + #year")
    public List<Holiday> getHolidaysByCity(String cityCode, Integer year) {
        return holidayRepository.findHolidaysByCityAndYear(cityCode, year);
    }
}
```

#### 6.2.2 前端缓存
```javascript
// 使用localStorage缓存城市列表
const getCitiesFromCache = () => {
  const cached = localStorage.getItem('cities');
  return cached ? JSON.parse(cached) : null;
};
```

### 6.3 前端优化

#### 6.3.1 代码分割
```javascript
// 懒加载组件
const HolidayManager = React.lazy(() => import('./components/HolidayManager'));

function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <HolidayManager />
    </Suspense>
  );
}
```

#### 6.3.2 打包优化
```javascript
// webpack配置优化
module.exports = {
  optimization: {
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          chunks: 'all',
        },
      },
    },
  },
};
```

## 7. 安全考虑

### 7.1 输入验证
- 所有API输入参数进行严格验证
- 防止SQL注入攻击
- 日期格式验证和范围检查

### 7.2 错误处理
- 不暴露系统内部信息
- 统一的错误响应格式
- 详细的日志记录

### 7.3 CORS配置
```java
@CrossOrigin(origins = "*")
@RestController
public class WorkdayController {
    // API endpoints
}
```

## 8. 监控和日志

### 8.1 应用监控
```yaml
# application.yml
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
  endpoint:
    health:
      show-details: always
```

### 8.2 日志配置
```yaml
logging:
  level:
    com.workday: DEBUG
    org.springframework.web: INFO
    org.hibernate.SQL: DEBUG
  pattern:
    console: "%d{yyyy-MM-dd HH:mm:ss} - %msg%n"
    file: "%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n"
  file:
    name: logs/workday-calculator.log
```

## 9. 测试策略

### 9.1 单元测试
```java
@SpringBootTest
class WorkdayCalculatorServiceTest {
    
    @Test
    void testCalculateWorkdays() {
        // Given
        LocalDate startDate = LocalDate.of(2024, 1, 1);
        
        // When
        DateCalculationResponse result = service.calculateWorkdays(startDate, 5, "BJ", true);
        
        // Then
        assertThat(result.getEndDate()).isEqualTo(LocalDate.of(2024, 1, 8));
    }
}
```

### 9.2 集成测试
```java
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class WorkdayControllerIntegrationTest {
    
    @Test
    void testCalculateEndpoint() throws Exception {
        mockMvc.perform(post("/api/workday/calculate")
                .contentType(MediaType.APPLICATION_JSON)
                .content(requestJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.endDate").value("2024-01-08"));
    }
}
```

### 9.3 前端测试
```javascript
// App.test.js
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

test('renders date calculator form', () => {
  render(<App />);
  const calculateButton = screen.getByText(/开始计算/i);
  expect(calculateButton).toBeInTheDocument();
});
```

---

**文档版本**：v1.0  
**创建日期**：2024年1月  
**最后更新**：2024年1月  
**维护人员**：开发团队
