package com.deutschlex.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "verbs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Verb {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "word_id", nullable = false, unique = true)
    private Word word;

    @Column(nullable = false)
    private String infinitive;

    @Column(name = "past_participle")
    private String pastParticiple;

    @Column(name = "simple_past")
    private String simplePast;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Auxiliary auxiliary;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Regularity regularity;

    @Column(name = "is_separable")
    private Boolean isSeparable = false;

    @Column(name = "separable_prefix")
    private String separablePrefix;

    @Column(name = "stem_vowel_change")
    private String stemVowelChange;

    public enum Auxiliary {
        HABEN, SEIN, HABEN_SEIN
    }

    public enum Regularity {
        REGULAR, IRREGULAR, MIXED
    }
}
