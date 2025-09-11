import React from 'react';
import { Card } from 'antd';
import type { CalculationResult as CalculationResultType } from '../types';

interface CalculationResultProps {
  result: CalculationResultType | null;
}

const CalculationResult: React.FC<CalculationResultProps> = ({ result }) => {
  if (!result) return null;

  return (
    <Card className="result-card shadow-md" title="计算结果" size="small">
      <div className="text-base leading-relaxed">
        <p className="mb-2">
          <strong>结束日期:</strong> 
          <span className="text-blue-500 text-lg font-semibold ml-2">
            {result.endDate}
          </span>
        </p>
        <p className="mb-2">
          <strong>实际跨越天数:</strong> {result.actualDays} 天
        </p>
        {result.skippedHolidays?.length && result.skippedHolidays.length > 0 && (
          <p className="mb-2">
            <strong>跳过的节假日:</strong> {result.skippedHolidays.join(', ')}
          </p>
        )}
        {result.skippedWeekends?.length && result.skippedWeekends.length > 0 && (
          <p className="mb-2">
            <strong>跳过的周末:</strong> {result.skippedWeekends.join(', ')}
          </p>
        )}
        {result.message && (
          <p className="text-green-500 italic">{result.message}</p>
        )}
      </div>
    </Card>
  );
};

export default CalculationResult;
