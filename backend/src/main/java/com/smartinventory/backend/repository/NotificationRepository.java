package com.smartinventory.backend.repository;

import com.smartinventory.backend.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByUserIdOrderBySentAtDesc(Long userId);

    List<Notification> findByUserIdAndReadFlagFalseOrderBySentAtDesc(Long userId);

    void deleteByUserId(Long userId);
}
