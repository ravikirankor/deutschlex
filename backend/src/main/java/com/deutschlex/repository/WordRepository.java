package com.deutschlex.repository;

import com.deutschlex.model.Word;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WordRepository extends JpaRepository<Word, Long> {

    Optional<Word> findByNormalizedWord(String normalizedWord);

    Optional<Word> findByLemmaIgnoreCase(String lemma);

    @Query("""
        SELECT w FROM Word w
        WHERE w.normalizedWord LIKE :prefix%
        ORDER BY w.frequencyRank ASC NULLS LAST
        LIMIT :limit
        """)
    List<Word> searchByPrefix(@Param("prefix") String prefix, @Param("limit") int limit);

    @Query("""
        SELECT w FROM Word w
        WHERE w.cefrLevel = :level
        ORDER BY w.frequencyRank ASC
        """)
    List<Word> findByCefrLevel(@Param("level") Word.CefrLevel level);
}
