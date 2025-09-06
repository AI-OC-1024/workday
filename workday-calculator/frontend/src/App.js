import React, { useState, useEffect } from 'react';
import { Layout, Card, Form, DatePicker, InputNumber, Select, Switch, Button, Row, Col, message, Table, Tag, Divider } from 'antd';
import { CalendarOutlined, ClockCircleOutlined, CalculatorOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import axios from 'axios';
import './App.css';

const { Header, Content, Footer } = Layout;
const { Option } = Select;

function App() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [cities, setCities] = useState([]);
  const [holidays, setHolidays] = useState([]);
  const [selectedCity, setSelectedCity] = useState('BJ');

  useEffect(() => {
    fetchCities();
    fetchHolidays('BJ', new Date().getFullYear());
  }, []);

  const fetchCities = async () => {
    try {
      const response = await axios.get('/api/workday/cities');
      setCities(response.data);
    } catch (error) {
      message.error('获取城市列表失败');
    }
  };

  const fetchHolidays = async (cityCode, year) => {
    try {
      const response = await axios.get(`/api/workday/holidays/${cityCode}?year=${year}`);
      setHolidays(response.data);
    } catch (error) {
      message.error('获取节假日列表失败');
    }
  };

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const requestData = {
        startDate: values.startDate.format('YYYY-MM-DD'),
        days: values.days,
        dateType: values.dateType,
        skipHoliday: values.skipHoliday,
        cityCode: values.cityCode
      };

      const response = await axios.post('/api/workday/calculate', requestData);
      setResult(response.data);
      message.success('计算完成');
    } catch (error) {
      message.error('计算失败: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const onCityChange = (cityCode) => {
    setSelectedCity(cityCode);
    fetchHolidays(cityCode, new Date().getFullYear());
  };

  const holidayColumns = [
    {
      title: '日期',
      dataIndex: 'holidayDate',
      key: 'holidayDate',
      render: (date) => dayjs(date).format('YYYY-MM-DD')
    },
    {
      title: '节假日名称',
      dataIndex: 'holidayName',
      key: 'holidayName'
    },
    {
      title: '类型',
      key: 'type',
      render: (_, record) => (
        <Tag color={record.isWorkday ? 'green' : 'red'}>
          {record.isWorkday ? '补班日' : '节假日'}
        </Tag>
      )
    }
  ];

  return (
    <Layout className="layout">
      <Header className="app-header">
        <h1><CalendarOutlined /> 工作日计算系统</h1>
        <p>支持多城市节假日政策的智能工作日计算工具</p>
      </Header>
      
      <Content className="main-content">
        <Row gutter={[24, 24]}>
          <Col xs={24} lg={12}>
            <Card 
              title={<><CalculatorOutlined /> 日期计算</>} 
              className="calculation-card"
            >
              <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
                initialValues={{
                  dateType: 'WORKDAY',
                  skipHoliday: true,
                  cityCode: 'BJ',
                  startDate: dayjs()
                }}
              >
                <Form.Item
                  label="城市"
                  name="cityCode"
                  rules={[{ required: true, message: '请选择城市' }]}
                >
                  <Select onChange={onCityChange} placeholder="选择城市">
                    {cities.map(city => (
                      <Option key={city.cityCode} value={city.cityCode}>
                        {city.cityName} ({city.province})
                      </Option>
                    ))}
                  </Select>
                </Form.Item>

                <Form.Item
                  label="起始日期"
                  name="startDate"
                  rules={[{ required: true, message: '请选择起始日期' }]}
                >
                  <DatePicker style={{ width: '100%' }} />
                </Form.Item>

                <Form.Item
                  label="天数"
                  name="days"
                  rules={[
                    { required: true, message: '请输入天数' },
                    { type: 'number', min: 1, max: 365, message: '天数必须在1-365之间' }
                  ]}
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    placeholder="请输入天数"
                    min={1}
                    max={365}
                  />
                </Form.Item>

                <Form.Item
                  label="日期类型"
                  name="dateType"
                  rules={[{ required: true, message: '请选择日期类型' }]}
                >
                  <Select>
                    <Option value="NATURAL">自然日</Option>
                    <Option value="WORKDAY">工作日</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  label="遇到节假日是否顺延"
                  name="skipHoliday"
                  valuePropName="checked"
                >
                  <Switch />
                </Form.Item>

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    block
                    size="large"
                    icon={<ClockCircleOutlined />}
                  >
                    开始计算
                  </Button>
                </Form.Item>
              </Form>

              {result && (
                <Card className="result-card" title="计算结果" size="small">
                  <div style={{ fontSize: '16px', lineHeight: '1.8' }}>
                    <p><strong>结束日期:</strong> <span style={{ color: '#1890ff', fontSize: '18px' }}>{result.endDate}</span></p>
                    <p><strong>实际跨越天数:</strong> {result.actualDays} 天</p>
                    {result.skippedHolidays?.length > 0 && (
                      <p><strong>跳过的节假日:</strong> {result.skippedHolidays.join(', ')}</p>
                    )}
                    {result.skippedWeekends?.length > 0 && (
                      <p><strong>跳过的周末:</strong> {result.skippedWeekends.join(', ')}</p>
                    )}
                    {result.message && (
                      <p style={{ color: '#52c41a', fontStyle: 'italic' }}>{result.message}</p>
                    )}
                  </div>
                </Card>
              )}
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <Card 
              title={<><CalendarOutlined /> 节假日管理</>}
              extra={
                <Select
                  defaultValue={new Date().getFullYear()}
                  style={{ width: 100 }}
                  onChange={(year) => fetchHolidays(selectedCity, year)}
                >
                  <Option value={2023}>2023</Option>
                  <Option value={2024}>2024</Option>
                  <Option value={2025}>2025</Option>
                </Select>
              }
            >
              <div className="holiday-list">
                <Table
                  dataSource={holidays}
                  columns={holidayColumns}
                  rowKey="id"
                  size="small"
                  pagination={{
                    pageSize: 10,
                    showSizeChanger: false,
                    showQuickJumper: true
                  }}
                />
              </div>
            </Card>
          </Col>
        </Row>
      </Content>

      <Footer className="footer">
        <Divider />
        <p>工作日计算系统 ©2024 - 支持多城市节假日政策</p>
      </Footer>
    </Layout>
  );
}

export default App;
