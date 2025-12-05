package com.smartinventory.backend.repository;

import com.smartinventory.backend.entity.Item;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ItemRepository extends JpaRepository<Item, Long> {
    List<Item> findByUserId(Long userId);

    List<Item> findByUserEmail(String email);

    @Query("SELECT i FROM Item i WHERE i.expiryDate BETWEEN :startDate AND :endDate")
    List<Item> findItemsExpiringBetween(LocalDate startDate, LocalDate endDate);

    List<Item> findByExpiryDate(LocalDate date);

    @Query("SELECT i FROM Item i WHERE i.barcode = :barcode AND i.user.email = :email")
    java.util.Optional<Item> findByBarcodeAndUserEmail(String barcode, String email);

    @Query("SELECT i FROM Item i WHERE i.user.email = :email AND " +
            "(LOWER(i.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(i.category) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "i.barcode LIKE CONCAT('%', :query, '%'))")
    List<Item> searchByNameOrCategoryOrBarcode(String query, String email);

    void deleteByUserEmail(String email);
}
