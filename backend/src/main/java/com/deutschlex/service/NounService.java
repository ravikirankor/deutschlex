package com.deutschlex.service;

import com.deutschlex.dto.WordDetailResponse;
import com.deutschlex.model.Noun;
import com.deutschlex.model.Word;
import com.deutschlex.repository.NounRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class NounService {

    private final NounRepository nounRepository;

    public WordDetailResponse.NounInfo buildNounInfo(Word word) {
        return nounRepository.findByWord(word)
                .map(noun -> WordDetailResponse.NounInfo.builder()
                        .article(noun.getArticle().name().toLowerCase())
                        .gender(noun.getGender().name())
                        .pluralForm(noun.getPluralForm())
                        .caseTable(buildCaseTable(noun))
                        .build())
                .orElse(null);
    }

    private Map<String, Map<String, String>> buildCaseTable(Noun noun) {
        // TODO: populate from noun_cases table
        // Placeholder structure for Haus example:
        Map<String, Map<String, String>> table = new LinkedHashMap<>();

        Map<String, String> nominative = new LinkedHashMap<>();
        nominative.put("singular", noun.getArticle().name().toLowerCase() + " " + noun.getWord().getLemma());
        nominative.put("plural", "die " + noun.getPluralForm());
        table.put("nominative", nominative);

        Map<String, String> accusative = new LinkedHashMap<>();
        accusative.put("singular", resolveAccusativeArticle(noun) + " " + noun.getWord().getLemma());
        accusative.put("plural", "die " + noun.getPluralForm());
        table.put("accusative", accusative);

        Map<String, String> dative = new LinkedHashMap<>();
        dative.put("singular", resolveDativeArticle(noun) + " " + noun.getWord().getLemma());
        dative.put("plural", "den " + noun.getDativePlural());
        table.put("dative", dative);

        Map<String, String> genitive = new LinkedHashMap<>();
        genitive.put("singular", resolveGenitiveArticle(noun) + " " + noun.getGenitiveSingular());
        genitive.put("plural", "der " + noun.getPluralForm());
        table.put("genitive", genitive);

        return table;
    }

    private String resolveAccusativeArticle(Noun noun) {
        return switch (noun.getGender()) {
            case MASCULINE -> "den";
            case FEMININE -> "die";
            case NEUTER -> "das";
        };
    }

    private String resolveDativeArticle(Noun noun) {
        return switch (noun.getGender()) {
            case MASCULINE -> "dem";
            case FEMININE -> "der";
            case NEUTER -> "dem";
        };
    }

    private String resolveGenitiveArticle(Noun noun) {
        return switch (noun.getGender()) {
            case MASCULINE -> "des";
            case FEMININE -> "der";
            case NEUTER -> "des";
        };
    }
}
