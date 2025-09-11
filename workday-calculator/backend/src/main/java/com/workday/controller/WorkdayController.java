package com.workday.controller;

import com.workday.dto.DateCalculationRequest;
import com.workday.dto.DateCalculationResponse;
import com.workday.dto.HolidayCreateRequest;
import com.workday.entity.City;
import com.workday.entity.Holiday;
import com.workday.repository.CityRepository;
import com.workday.service.WorkdayCalculatorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/workday")
@Tag(name = "工作日计算", description = "工作日计算和节假日管理API")
@CrossOrigin(origins = "*")
public class WorkdayController {
    
    @Autowired
    private WorkdayCalculatorService workdayCalculatorService;
    
    @Autowired
    private CityRepository cityRepository;
    
    @PostMapping("/calculate")
    @Operation(summary = "计算日期", description = "根据起始日期、天数、日期类型和是否顺延计算目标日期")
    public ResponseEntity<DateCalculationResponse> calculateDate(@Valid @RequestBody DateCalculationRequest request) {
        try {
            DateCalculationResponse response = workdayCalculatorService.calculateDate(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            DateCalculationResponse errorResponse = new DateCalculationResponse();
            errorResponse.setMessage("计算失败: " + e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }
    
    @GetMapping("/cities")
    @Operation(summary = "获取城市列表", description = "获取所有支持的城市列表")
    public ResponseEntity<List<City>> getCities() {
        List<City> cities = cityRepository.findAll();
        return ResponseEntity.ok(cities);
    }
    
    @GetMapping("/holidays/{cityCode}")
    @Operation(summary = "获取城市节假日", description = "获取指定城市指定年份的节假日列表")
    public ResponseEntity<List<Holiday>> getHolidays(@PathVariable String cityCode, 
                                                    @RequestParam(defaultValue = "2024") Integer year) {
        try {
            List<Holiday> holidays = workdayCalculatorService.getHolidaysByCity(cityCode, year);
            return ResponseEntity.ok(holidays);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/isWorkday")
    @Operation(summary = "判断是否为工作日", description = "判断指定日期在指定城市是否为工作日")
    public ResponseEntity<Boolean> isWorkday(@RequestParam String date, 
                                           @RequestParam(defaultValue = "BJ") String cityCode) {
        try {
            LocalDate localDate = LocalDate.parse(date);
            boolean isWorkday = workdayCalculatorService.isWorkday(localDate, cityCode);
            return ResponseEntity.ok(isWorkday);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PostMapping("/holidays")
    @Operation(summary = "创建节假日", description = "为指定城市创建新的节假日记录")
    public ResponseEntity<Holiday> createHoliday(@Valid @RequestBody HolidayCreateRequest request) {
        try {
            Holiday holiday = workdayCalculatorService.createHoliday(request);
            return ResponseEntity.ok(holiday);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
