package com.aiautomation.contentautomator.repository;

import com.aiautomation.contentautomator.entity.EnterpriseSettings;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface EnterpriseSettingsRepository extends JpaRepository<EnterpriseSettings, Long> {
    Optional<EnterpriseSettings> findByTenantId(String tenantId);
    boolean existsByTenantId(String tenantId);
    void deleteByTenantId(String tenantId);
}
