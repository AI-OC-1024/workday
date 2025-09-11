import React, { useState, useEffect } from 'react';
import { Card, Form, DatePicker, InputNumber, Select, Switch, Button, message } from 'antd';
import { CalculatorOutlined, ClockCircleOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import type { City, CalculationRequest, CalculationResult } from '../types';
import { cityApi, calculationApi } from '../services/api';

const { Option } = Select;

interface FormValues {
  startDate: Dayjs;
  days: number;
  dateType: 'NATURAL' | 'WORKDAY';
  skipHoliday: boolean;
  cityCode: string;
}

interface WorkdayCalculatorProps {
  onResult: (result: CalculationResult | null) => void;
}

const WorkdayCalculator: React.FC<WorkdayCalculatorProps> = ({ onResult }) => {
  const [form] = Form.useForm<FormValues>();
  const [loading, setLoading] = useState<boolean>(false);
  const [cities, setCities] = useState<City[]>([]);

  useEffect(() => {
    fetchCities();
  }, []);

  const fetchCities = async (): Promise<void> => {
    try {
      const citiesData = await cityApi.getCities();
      setCities(citiesData);
    } catch (error) {
      message.error('获取城市列表失败');
    }
  };

  const onFinish = async (values: FormValues): Promise<void> => {
    setLoading(true);
    try {
      const requestData: CalculationRequest = {
        startDate: values.startDate.format('YYYY-MM-DD'),
        days: values.days,
        dateType: values.dateType,
        skipHoliday: values.skipHoliday,
        cityCode: values.cityCode
      };

      const result = await calculationApi.calculate(requestData);
      onResult(result);
      message.success('计算完成');
    } catch (error: any) {
      message.error('计算失败: ' + (error.response?.data?.message || error.message));
      onResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card 
      title={<><CalculatorOutlined /> 工作日计算</>} 
      className="calculation-card shadow-lg"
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
          <Select placeholder="选择城市" className="w-full">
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
          <DatePicker className="w-full" />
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
            className="w-full"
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
          <Select className="w-full">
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
            className="bg-blue-500 hover:bg-blue-600"
          >
            开始计算
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default WorkdayCalculator;
