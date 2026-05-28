package com.aiautomation.contentautomator.repository;

import com.aiautomation.contentautomator.entity.Campaign;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CampaignRepository extends JpaRepository<Campaign, Long> {
    List<Campaign> findByTenantIdOrderByCreatedAtDesc(String tenantId);
}
