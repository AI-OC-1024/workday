import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Select, Button, Modal, Form, DatePicker, Input, Switch, message, Popconfirm } from 'antd';
import { CalendarOutlined, PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import type { Holiday, City, HolidayFormData } from '../types';
import { holidayApi, cityApi } from '../services/api';

const { Option } = Select;

interface HolidayFormValues {
  holidayDate: Dayjs;
  holidayName: string;
  isWorkday: boolean;
}

const HolidayManagement: React.FC = () => {
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [selectedCity, setSelectedCity] = useState<string>('BJ');
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [loading, setLoading] = useState<boolean>(false);
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [editingHoliday, setEditingHoliday] = useState<Holiday | null>(null);
  const [form] = Form.useForm<HolidayFormValues>();

  useEffect(() => {
    fetchCities();
  }, []);

  useEffect(() => {
    if (selectedCity) {
      fetchHolidays(selectedCity, selectedYear);
    }
  }, [selectedCity, selectedYear]);

  const fetchCities = async (): Promise<void> => {
    try {
      const citiesData = await cityApi.getCities();
      setCities(citiesData);
    } catch (error) {
      message.error('获取城市列表失败');
    }
  };

  const fetchHolidays = async (cityCode: string, year: number): Promise<void> => {
    setLoading(true);
    try {
      const holidaysData = await holidayApi.getHolidays(cityCode, year);
      setHolidays(holidaysData);
    } catch (error) {
      message.error('获取节假日列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = (): void => {
    setEditingHoliday(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (holiday: Holiday): void => {
    setEditingHoliday(holiday);
    form.setFieldsValue({
      holidayDate: dayjs(holiday.holidayDate),
      holidayName: holiday.holidayName,
      isWorkday: holiday.isWorkday,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: number): Promise<void> => {
    try {
      await holidayApi.deleteHoliday(id);
      message.success('删除成功');
      fetchHolidays(selectedCity, selectedYear);
    } catch (error) {
      message.error('删除失败');
    }
  };

  const handleSubmit = async (values: HolidayFormValues): Promise<void> => {
    try {
      const holidayData: HolidayFormData = {
        holidayDate: values.holidayDate.format('YYYY-MM-DD'),
        holidayName: values.holidayName,
        isWorkday: values.isWorkday,
        cityCode: selectedCity,
      };

      if (editingHoliday) {
        await holidayApi.updateHoliday(editingHoliday.id, holidayData);
        message.success('更新成功');
      } else {
        await holidayApi.addHoliday(holidayData);
        message.success('添加成功');
      }

      setModalVisible(false);
      fetchHolidays(selectedCity, selectedYear);
    } catch (error) {
      message.error(editingHoliday ? '更新失败' : '添加失败');
    }
  };

  const columns = [
    {
      title: '日期',
      dataIndex: 'holidayDate',
      key: 'holidayDate',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD'),
      sorter: (a: Holiday, b: Holiday) => dayjs(a.holidayDate).unix() - dayjs(b.holidayDate).unix(),
    },
    {
      title: '节假日名称',
      dataIndex: 'holidayName',
      key: 'holidayName',
    },
    {
      title: '类型',
      key: 'type',
      render: (_: any, record: Holiday) => (
        <Tag color={record.isWorkday ? 'green' : 'red'}>
          {record.isWorkday ? '补班日' : '节假日'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: Holiday) => (
        <div className="space-x-2">
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个节假日吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
            >
              删除
            </Button>
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <Card 
      title={<><CalendarOutlined /> 节假日管理</>}
      className="shadow-lg"
      extra={
        <div className="flex space-x-2">
          <Select
            value={selectedCity}
            style={{ width: 120 }}
            onChange={setSelectedCity}
          >
            {cities.map(city => (
              <Option key={city.cityCode} value={city.cityCode}>
                {city.cityName}
              </Option>
            ))}
          </Select>
          <Select
            value={selectedYear}
            style={{ width: 100 }}
            onChange={setSelectedYear}
          >
            <Option value={2023}>2023</Option>
            <Option value={2024}>2024</Option>
            <Option value={2025}>2025</Option>
            <Option value={2026}>2026</Option>
          </Select>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
          >
            添加节假日
          </Button>
        </div>
      }
    >
      <div className="holiday-list">
        <Table
          dataSource={holidays}
          columns={columns}
          rowKey="id"
          loading={loading}
          size="small"
          pagination={{
            pageSize: 10,
            showSizeChanger: false,
            showQuickJumper: true,
          }}
        />
      </div>

      <Modal
        title={editingHoliday ? '编辑节假日' : '添加节假日'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            isWorkday: false,
          }}
        >
          <Form.Item
            label="日期"
            name="holidayDate"
            rules={[{ required: true, message: '请选择日期' }]}
          >
            <DatePicker className="w-full" />
          </Form.Item>

          <Form.Item
            label="节假日名称"
            name="holidayName"
            rules={[{ required: true, message: '请输入节假日名称' }]}
          >
            <Input placeholder="请输入节假日名称" />
          </Form.Item>

          <Form.Item
            label="是否为补班日"
            name="isWorkday"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>

          <Form.Item>
            <div className="flex justify-end space-x-2">
              <Button onClick={() => setModalVisible(false)}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                {editingHoliday ? '更新' : '添加'}
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default HolidayManagement;
