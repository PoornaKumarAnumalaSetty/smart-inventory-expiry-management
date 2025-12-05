package com.smartinventory.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "waste_forecasts")
public class WasteForecast {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = true)
    private User user;

    @Column(nullable = false)
    private LocalDate date;

    @Column(name = "predicted_waste_value")
    private Double predictedWasteValue;

    @Column(name = "predicted_waste_quantity")
    private Double predictedWasteQuantity;

    @Column(name = "item_count")
    private Integer itemCount;
}
