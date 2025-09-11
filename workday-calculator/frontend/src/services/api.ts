import axios from 'axios';
import type { City, Holiday, CalculationRequest, CalculationResult, HolidayFormData } from '../types';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

// 城市相关API
export const cityApi = {
  // 获取所有城市列表
  getCities: (): Promise<City[]> => 
    api.get<City[]>('/workday/cities').then(res => res.data),
};

// 节假日相关API
export const holidayApi = {
  // 获取指定城市和年份的节假日列表
  getHolidays: (cityCode: string, year: number): Promise<Holiday[]> =>
    api.get<Holiday[]>(`/workday/holidays/${cityCode}?year=${year}`).then(res => res.data),
  
  // 添加节假日
  addHoliday: (holiday: HolidayFormData): Promise<Holiday> =>
    api.post<Holiday>('/workday/holidays', holiday).then(res => res.data),
  
  // 更新节假日
  updateHoliday: (id: number, holiday: HolidayFormData): Promise<Holiday> =>
    api.put<Holiday>(`/workday/holidays/${id}`, holiday).then(res => res.data),
  
  // 删除节假日
  deleteHoliday: (id: number): Promise<void> =>
    api.delete(`/workday/holidays/${id}`).then(() => undefined),
};

// 工作日计算API
export const calculationApi = {
  // 计算工作日
  calculate: (request: CalculationRequest): Promise<CalculationResult> =>
    api.post<CalculationResult>('/workday/calculate', request).then(res => res.data),
};
