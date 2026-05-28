package com.aiautomation.contentautomator.repository;

import com.aiautomation.contentautomator.entity.WhatsAppConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface WhatsAppConfigRepository extends JpaRepository<WhatsAppConfig, Long> {
    Optional<WhatsAppConfig> findByTenantId(String tenantId);
    boolean existsByTenantId(String tenantId);
    void deleteByTenantId(String tenantId);
}
