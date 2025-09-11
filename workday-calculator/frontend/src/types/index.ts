export interface City {
  cityCode: string;
  cityName: string;
  province: string;
}

export interface Holiday {
  id: number;
  holidayDate: string;
  holidayName: string;
  isWorkday: boolean;
}

export interface CalculationRequest {
  startDate: string;
  days: number;
  dateType: 'NATURAL' | 'WORKDAY';
  skipHoliday: boolean;
  cityCode: string;
}

export interface CalculationResult {
  endDate: string;
  actualDays: number;
  skippedHolidays?: string[];
  skippedWeekends?: string[];
  message?: string;
}

export interface HolidayFormData {
  holidayDate: string;
  holidayName: string;
  isWorkday: boolean;
  cityCode: string;
}
