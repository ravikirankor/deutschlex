package com.deutschlex.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "words", indexes = {
    @Index(name = "idx_words_lemma", columnList = "lemma"),
    @Index(name = "idx_words_normalized", columnList = "normalized_word"),
    @Index(name = "idx_words_pos", columnList = "part_of_speech")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Word {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String lemma;

    @Column(name = "normalized_word", nullable = false)
    private String normalizedWord;

    @Enumerated(EnumType.STRING)
    @Column(name = "part_of_speech", nullable = false)
    private PartOfSpeech partOfSpeech;

    @Column(name = "frequency_rank")
    private Integer frequencyRank;

    @Enumerated(EnumType.STRING)
    @Column(name = "cefr_level")
    private CefrLevel cefrLevel;

    @Column(name = "is_compound")
    private Boolean isCompound = false;

    @Column(name = "compound_parts")
    private String compoundParts;

    @Column(name = "ipa_pronunciation")
    private String ipaPronunciation;

    @Column(name = "audio_url")
    private String audioUrl;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (lemma != null) {
            normalizedWord = lemma.toLowerCase().trim();
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public enum PartOfSpeech {
        NOUN, VERB, ADJECTIVE, ADVERB, ARTICLE,
        PRONOUN, PREPOSITION, CONJUNCTION, INTERJECTION, NUMERAL
    }

    public enum CefrLevel {
        A1, A2, B1, B2, C1, C2
    }
}
