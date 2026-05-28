package com.aiautomation.contentautomator.repository;

import com.aiautomation.contentautomator.entity.AiModelConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AiModelConfigRepository extends JpaRepository<AiModelConfig, Long> {
    Optional<AiModelConfig> findByModelKey(String modelKey);
    Optional<AiModelConfig> findByActiveTrue();
    List<AiModelConfig> findAllByOrderByIdAsc();
}
