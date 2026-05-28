package com.aiautomation.contentautomator.repository;

import com.aiautomation.contentautomator.entity.LinkedInSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface LinkedInSessionRepository extends JpaRepository<LinkedInSession, Long> {
    Optional<LinkedInSession> findFirstByOrderByIdDesc();
    Optional<LinkedInSession> findByUserId(Long userId);
    List<LinkedInSession> findByTenantId(String tenantId);
}
