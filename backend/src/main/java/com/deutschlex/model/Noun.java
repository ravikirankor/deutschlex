package com.deutschlex.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "nouns")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Noun {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "word_id", nullable = false, unique = true)
    private Word word;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Gender gender;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Article article;

    @Column(name = "plural_form")
    private String pluralForm;

    @Column(name = "genitive_singular")
    private String genitiveSingular;

    @Column(name = "dative_plural")
    private String dativePlural;

    @Column(name = "plural_rule")
    private String pluralRule;

    public enum Gender {
        MASCULINE, FEMININE, NEUTER
    }

    public enum Article {
        DER, DIE, DAS
    }
}
