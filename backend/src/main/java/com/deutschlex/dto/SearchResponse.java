package com.deutschlex.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SearchResponse {
    private String lemma;
    private String partOfSpeech;
    private String article;
    private String cefrLevel;
    private String shortMeaning;
}
