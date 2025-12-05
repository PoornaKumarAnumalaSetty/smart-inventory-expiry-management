package com.smartinventory.backend.repository;

import com.smartinventory.backend.entity.WasteForecast;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface WasteForecastRepository extends JpaRepository<WasteForecast, Long> {
    List<WasteForecast> findByUserId(Long userId);

    List<WasteForecast> findByDateBetweenOrderByDateAsc(LocalDate startDate, LocalDate endDate);
}
