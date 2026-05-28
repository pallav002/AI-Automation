package com.aiautomation.contentautomator.repository;

import com.aiautomation.contentautomator.entity.AiUsageRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AiUsageRecordRepository extends JpaRepository<AiUsageRecord, Long> {

    long countByTenantId(String tenantId);

    @Query("SELECT COALESCE(SUM(r.inputTokens), 0) FROM AiUsageRecord r WHERE r.tenantId = :tenantId")
    long sumInputTokensByTenantId(@Param("tenantId") String tenantId);

    @Query("SELECT COALESCE(SUM(r.outputTokens), 0) FROM AiUsageRecord r WHERE r.tenantId = :tenantId")
    long sumOutputTokensByTenantId(@Param("tenantId") String tenantId);

    @Query("SELECT COALESCE(SUM(r.totalTokens), 0) FROM AiUsageRecord r WHERE r.tenantId = :tenantId")
    long sumTotalTokensByTenantId(@Param("tenantId") String tenantId);

    @Query("SELECT COALESCE(SUM(r.estimatedCostUsd), 0.0) FROM AiUsageRecord r WHERE r.tenantId = :tenantId")
    Double sumCostByTenantId(@Param("tenantId") String tenantId);

    @Query("SELECT COUNT(r) FROM AiUsageRecord r WHERE r.tenantId = :tenantId AND r.requestType = 'GENERATE'")
    long countGenerationsByTenantId(@Param("tenantId") String tenantId);

    @Query("SELECT COUNT(r) FROM AiUsageRecord r WHERE r.tenantId = :tenantId AND r.requestType LIKE 'REGENERATE%'")
    long countRegenerationsByTenantId(@Param("tenantId") String tenantId);

    // Returns [userId, requestCount, totalTokens, totalCost] per employee in an enterprise
    @Query("SELECT r.userId, COUNT(r), COALESCE(SUM(r.totalTokens), 0), COALESCE(SUM(r.estimatedCostUsd), 0.0) " +
           "FROM AiUsageRecord r WHERE r.tenantId = :tenantId GROUP BY r.userId ORDER BY SUM(r.estimatedCostUsd) DESC")
    List<Object[]> getEmployeeUsageSummaryByTenantId(@Param("tenantId") String tenantId);
}
