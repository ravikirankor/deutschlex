package com.deutschlex.service;

import com.deutschlex.dto.WordDetailResponse;
import com.deutschlex.dto.SearchResponse;
import com.deutschlex.exception.WordNotFoundException;
import com.deutschlex.model.Word;
import com.deutschlex.repository.WordRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class WordService {

    private final WordRepository wordRepository;
    private final NounService nounService;
    private final VerbService verbService;

    @Cacheable(value = "words", key = "#word.toLowerCase()")
    public WordDetailResponse getWordDetail(String word) {
        log.info("Looking up word: {}", word);
        Word entity = wordRepository.findByNormalizedWord(word.toLowerCase())
                .orElseThrow(() -> new WordNotFoundException(word));

        WordDetailResponse.WordDetailResponseBuilder builder = WordDetailResponse.builder()
                .lemma(entity.getLemma())
                .partOfSpeech(entity.getPartOfSpeech().name())
                .cefrLevel(entity.getCefrLevel() != null ? entity.getCefrLevel().name() : null)
                .ipaPronunciation(entity.getIpaPronunciation())
                .audioUrl(entity.getAudioUrl())
                .isCompound(entity.getIsCompound());

        // Delegate to type-specific services
        switch (entity.getPartOfSpeech()) {
            case NOUN -> builder.noun(nounService.buildNounInfo(entity));
            case VERB -> builder.verb(verbService.buildVerbInfo(entity));
            default -> { /* handled inline for adjectives etc. */ }
        }

        return builder.build();
    }

    public WordDetailResponse getNounDetail(String word) {
        return getWordDetail(word);
    }

    public WordDetailResponse getVerbDetail(String word) {
        return getWordDetail(word);
    }

    public WordDetailResponse getAdjectiveDetail(String word) {
        return getWordDetail(word);
    }

    @Cacheable(value = "search", key = "#query + ':' + #limit")
    public List<SearchResponse> search(String query, int limit) {
        return wordRepository.searchByPrefix(query.toLowerCase(), limit)
                .stream()
                .map(w -> SearchResponse.builder()
                        .lemma(w.getLemma())
                        .partOfSpeech(w.getPartOfSpeech().name())
                        .cefrLevel(w.getCefrLevel() != null ? w.getCefrLevel().name() : null)
                        .build())
                .toList();
    }
}
