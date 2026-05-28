package com.aiautomation.contentautomator.repository;

import com.aiautomation.contentautomator.entity.BlogArticle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BlogArticleRepository extends JpaRepository<BlogArticle, Long> {
    List<BlogArticle> findByGenerationIdOrderByIdAsc(Long generationId);

    long countByGenerationUserIdAndPostedToLinkedInTrue(Long userId);

    @Query("SELECT COUNT(b) FROM BlogArticle b WHERE b.generation.tenantId = :tenantId AND b.postedToLinkedIn = true")
    long countPublishedByTenantId(@Param("tenantId") String tenantId);

    @Query("SELECT COUNT(b) FROM BlogArticle b WHERE b.generation.tenantId = :tenantId")
    long countByTenantId(@Param("tenantId") String tenantId);
}
