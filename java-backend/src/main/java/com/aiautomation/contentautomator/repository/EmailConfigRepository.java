package com.aiautomation.contentautomator.repository;

import com.aiautomation.contentautomator.entity.EmailConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface EmailConfigRepository extends JpaRepository<EmailConfig, Long> {
    Optional<EmailConfig> findByTenantId(String tenantId);
    boolean existsByTenantId(String tenantId);
    void deleteByTenantId(String tenantId);
}
