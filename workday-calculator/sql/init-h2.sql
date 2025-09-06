-- H2数据库兼容版本的初始化脚本

-- 创建城市表
CREATE TABLE cities (
    id IDENTITY PRIMARY KEY,
    city_code VARCHAR(10) UNIQUE NOT NULL,
    city_name VARCHAR(100) NOT NULL,
    province VARCHAR(50) NOT NULL,
    country VARCHAR(50) DEFAULT '中国',
    timezone VARCHAR(50) DEFAULT 'Asia/Shanghai',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建节假日类型表
CREATE TABLE holiday_types (
    id IDENTITY PRIMARY KEY,
    type_code VARCHAR(20) UNIQUE NOT NULL,
    type_name VARCHAR(50) NOT NULL,
    description TEXT,
    is_national BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建节假日表
CREATE TABLE holidays (
    id IDENTITY PRIMARY KEY,
    city_id INTEGER,
    holiday_type_id INTEGER,
    holiday_date DATE NOT NULL,
    holiday_name VARCHAR(100) NOT NULL,
    is_workday BOOLEAN DEFAULT false, -- 是否为补班日
    is_active BOOLEAN DEFAULT true,
    year INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_holidays_city FOREIGN KEY (city_id) REFERENCES cities(id),
    CONSTRAINT fk_holidays_type FOREIGN KEY (holiday_type_id) REFERENCES holiday_types(id),
    CONSTRAINT uk_holidays_city_date UNIQUE(city_id, holiday_date)
);

-- 创建工作日规则表
CREATE TABLE workday_rules (
    id IDENTITY PRIMARY KEY,
    city_id INTEGER,
    rule_name VARCHAR(100) NOT NULL,
    weekend_days VARCHAR(20) DEFAULT '6,0', -- 周末日期，0=周日，6=周六
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_workday_rules_city FOREIGN KEY (city_id) REFERENCES cities(id)
);

-- 创建日期计算日志表
CREATE TABLE calculation_logs (
    id IDENTITY PRIMARY KEY,
    city_id INTEGER,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    days_requested INTEGER NOT NULL,
    date_type VARCHAR(20) NOT NULL, -- NATURAL, WORKDAY
    skip_holiday BOOLEAN NOT NULL,
    actual_days INTEGER NOT NULL,
    skipped_holidays TEXT, -- JSON格式存储跳过的节假日
    calculation_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    client_ip VARCHAR(45),
    CONSTRAINT fk_calculation_logs_city FOREIGN KEY (city_id) REFERENCES cities(id)
);

-- 插入默认数据
INSERT INTO cities (city_code, city_name, province) VALUES 
('BJ', '北京', '北京市'),
('SH', '上海', '上海市'),
('GZ', '广州', '广东省'),
('SZ', '深圳', '广东省'),
('HZ', '杭州', '浙江省'),
('NJ', '南京', '江苏省'),
('CD', '成都', '四川省'),
('WH', '武汉', '湖北省');

INSERT INTO holiday_types (type_code, type_name, description, is_national) VALUES 
('NEW_YEAR', '元旦', '公历新年', true),
('SPRING_FESTIVAL', '春节', '农历新年', true),
('TOMB_SWEEPING', '清明节', '清明节', true),
('LABOR_DAY', '劳动节', '五一劳动节', true),
('DRAGON_BOAT', '端午节', '端午节', true),
('MID_AUTUMN', '中秋节', '中秋节', true),
('NATIONAL_DAY', '国庆节', '国庆节', true),
('LOCAL_HOLIDAY', '地方节假日', '地方特色节假日', false);

-- 插入2024年国家法定节假日（以北京为例）
INSERT INTO holidays (city_id, holiday_type_id, holiday_date, holiday_name, year) VALUES 
-- 元旦
(1, 1, '2024-01-01', '元旦', 2024),
-- 春节
(1, 2, '2024-02-10', '春节', 2024),
(1, 2, '2024-02-11', '春节', 2024),
(1, 2, '2024-02-12', '春节', 2024),
(1, 2, '2024-02-13', '春节', 2024),
(1, 2, '2024-02-14', '春节', 2024),
(1, 2, '2024-02-15', '春节', 2024),
(1, 2, '2024-02-16', '春节', 2024),
(1, 2, '2024-02-17', '春节', 2024),
-- 清明节
(1, 3, '2024-04-04', '清明节', 2024),
(1, 3, '2024-04-05', '清明节', 2024),
(1, 3, '2024-04-06', '清明节', 2024),
-- 劳动节
(1, 4, '2024-05-01', '劳动节', 2024),
(1, 4, '2024-05-02', '劳动节', 2024),
(1, 4, '2024-05-03', '劳动节', 2024),
(1, 4, '2024-05-04', '劳动节', 2024),
(1, 4, '2024-05-05', '劳动节', 2024),
-- 端午节
(1, 5, '2024-06-10', '端午节', 2024),
-- 中秋节
(1, 6, '2024-09-15', '中秋节', 2024),
(1, 6, '2024-09-16', '中秋节', 2024),
(1, 6, '2024-09-17', '中秋节', 2024),
-- 国庆节
(1, 7, '2024-10-01', '国庆节', 2024),
(1, 7, '2024-10-02', '国庆节', 2024),
(1, 7, '2024-10-03', '国庆节', 2024),
(1, 7, '2024-10-04', '国庆节', 2024),
(1, 7, '2024-10-05', '国庆节', 2024),
(1, 7, '2024-10-06', '国庆节', 2024),
(1, 7, '2024-10-07', '国庆节', 2024);

-- 插入补班日
INSERT INTO holidays (city_id, holiday_type_id, holiday_date, holiday_name, is_workday, year) VALUES 
(1, 2, '2024-02-04', '春节调休补班', true, 2024),
(1, 2, '2024-02-18', '春节调休补班', true, 2024),
(1, 4, '2024-04-28', '劳动节调休补班', true, 2024),
(1, 6, '2024-09-14', '中秋节调休补班', true, 2024),
(1, 7, '2024-09-29', '国庆节调休补班', true, 2024),
(1, 7, '2024-10-12', '国庆节调休补班', true, 2024);

-- 创建默认工作日规则
INSERT INTO workday_rules (city_id, rule_name, weekend_days, is_default) VALUES 
(1, '标准工作日规则', '6,0', true);

-- 创建索引
CREATE INDEX idx_holidays_city_date ON holidays(city_id, holiday_date);
CREATE INDEX idx_holidays_year ON holidays(year);
CREATE INDEX idx_calculation_logs_date ON calculation_logs(calculation_time);
CREATE INDEX idx_cities_code ON cities(city_code);
