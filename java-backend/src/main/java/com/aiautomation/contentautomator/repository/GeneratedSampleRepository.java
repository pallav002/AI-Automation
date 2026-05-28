package com.aiautomation.contentautomator.repository;

import com.aiautomation.contentautomator.entity.GeneratedSample;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface GeneratedSampleRepository extends JpaRepository<GeneratedSample, Long> {
    List<GeneratedSample> findByCampaignId(Long campaignId);
}
