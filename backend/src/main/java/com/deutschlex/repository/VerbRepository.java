package com.deutschlex.repository;

import com.deutschlex.model.Verb;
import com.deutschlex.model.Word;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface VerbRepository extends JpaRepository<Verb, Long> {
    Optional<Verb> findByWord(Word word);
}
