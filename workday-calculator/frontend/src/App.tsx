import React, { useState } from 'react';
import { Layout, Row, Col, Divider } from 'antd';
import { CalendarOutlined } from '@ant-design/icons';
import WorkdayCalculator from './components/WorkdayCalculator';
import CalculationResult from './components/CalculationResult';
import HolidayManagement from './components/HolidayManagement';
import type { CalculationResult as CalculationResultType } from './types';

const { Header, Content, Footer } = Layout;

function App() {
  const [result, setResult] = useState<CalculationResultType | null>(null);

  return (
    <Layout className="min-h-screen">
      <Header className="app-header">
        <h1><CalendarOutlined /> 工作日计算系统</h1>
        <p>支持多城市节假日政策的智能工作日计算工具</p>
      </Header>
      
      <Content className="main-content">
        <Row gutter={[24, 24]}>
          <Col xs={24} lg={12}>
            <WorkdayCalculator onResult={setResult} />
            <CalculationResult result={result} />
          </Col>

          <Col xs={24} lg={12}>
            <HolidayManagement />
          </Col>
        </Row>
      </Content>

      <Footer className="footer">
        <Divider />
        <p className="text-gray-600">工作日计算系统 ©2024 - 支持多城市节假日政策</p>
      </Footer>
    </Layout>
  );
}

export default App;
