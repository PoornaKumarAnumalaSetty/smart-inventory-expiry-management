package com.smartinventory.backend.entity;

import com.opencsv.bean.CsvBindByName;
import com.opencsv.bean.CsvDate;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "items")
public class Item {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @CsvBindByName(column = "name")
    @Column(nullable = false)
    private String name;

    @CsvBindByName(column = "category")
    private String category;

    @CsvBindByName(column = "quantity")
    private Double quantity;

    @CsvBindByName(column = "unit")
    private String unit;

    @CsvBindByName(column = "purchaseDate")
    @CsvDate(value = "yyyy-MM-dd")
    @Column(name = "purchase_date")
    private LocalDate purchaseDate;

    @CsvBindByName(column = "expiryDate")
    @CsvDate(value = "yyyy-MM-dd")
    @Column(name = "expiry_date")
    private LocalDate expiryDate;

    @CsvBindByName(column = "location")
    private String location;

    @CsvBindByName(column = "notes")
    private String notes;

    @CsvBindByName(column = "barcode")
    private String barcode;

    @CsvBindByName(column = "imageUrl")
    @Column(name = "image_url")
    private String imageUrl;

    @CsvBindByName(column = "unitPrice")
    @Column(name = "unit_price", columnDefinition = "numeric")
    private Double unitPrice;

    @Column(name = "thumbnail_url")
    private String thumbnailUrl;

    @Column(name = "consumption_rate", columnDefinition = "numeric")
    private Double consumptionRate;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
