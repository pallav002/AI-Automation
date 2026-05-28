package com.aiautomation.contentautomator.repository;

import com.aiautomation.contentautomator.entity.ContentGeneration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ContentGenerationRepository extends JpaRepository<ContentGeneration, Long> {

    List<ContentGeneration> findTop20ByUserIdOrderByCreatedAtDesc(Long userId);

    List<ContentGeneration> findByUserIdAndTenantIdOrderByCreatedAtDesc(Long userId, String tenantId);

    long countByUserId(Long userId);

    long countByUserIdAndTenantId(Long userId, String tenantId);

    long countByUserIdAndCreatedAtBetween(Long userId, LocalDateTime start, LocalDateTime end);

    long countByUserIdAndTenantIdAndCreatedAtBetween(Long userId, String tenantId, LocalDateTime start, LocalDateTime end);

    long countByTenantId(String tenantId);
}
