package com.deutschlex.repository;

import com.deutschlex.model.Noun;
import com.deutschlex.model.Word;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface NounRepository extends JpaRepository<Noun, Long> {
    Optional<Noun> findByWord(Word word);
}
