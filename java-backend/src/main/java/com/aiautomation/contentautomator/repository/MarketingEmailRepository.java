package com.aiautomation.contentautomator.repository;

import com.aiautomation.contentautomator.entity.MarketingEmail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MarketingEmailRepository extends JpaRepository<MarketingEmail, Long> {
    Optional<MarketingEmail> findByGenerationId(Long generationId);

    long countByGenerationUserIdAndEmailSentTrue(Long userId);

    @Query("SELECT COUNT(me) FROM MarketingEmail me WHERE me.generation.tenantId = :tenantId AND me.emailSent = true")
    long countSentByTenantId(@Param("tenantId") String tenantId);
}
