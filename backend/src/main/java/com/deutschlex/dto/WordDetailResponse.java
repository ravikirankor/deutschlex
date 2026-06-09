package com.deutschlex.dto;

import com.deutschlex.model.Word;
import lombok.*;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WordDetailResponse {

    private String lemma;
    private String partOfSpeech;
    private String cefrLevel;
    private String ipaPronunciation;
    private String audioUrl;
    private Boolean isCompound;
    private List<String> compoundParts;

    // Noun-specific
    private NounInfo noun;

    // Verb-specific
    private VerbInfo verb;

    // Adjective-specific
    private AdjectiveInfo adjective;

    private List<String> meanings;
    private List<ExampleSentence> examples;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class NounInfo {
        private String article;
        private String gender;
        private String pluralForm;
        // Map of case -> Map of number -> form
        // e.g. "nominative" -> {"singular": "das Haus", "plural": "die Häuser"}
        private Map<String, Map<String, String>> caseTable;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VerbInfo {
        private String infinitive;
        private String pastParticiple;
        private String simplePast;
        private String auxiliary;
        private Boolean isSeparable;
        private Boolean isRegular;
        // Map of tense -> Map of person -> conjugated form
        private Map<String, Map<String, String>> conjugationTable;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AdjectiveInfo {
        private String positive;
        private String comparative;
        private String superlative;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ExampleSentence {
        private String german;
        private String english;
    }
}
