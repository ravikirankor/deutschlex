package com.deutschlex.service;

import com.deutschlex.dto.WordDetailResponse;
import com.deutschlex.model.Verb;
import com.deutschlex.model.Word;
import com.deutschlex.repository.VerbRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class VerbService {

    private final VerbRepository verbRepository;

    public WordDetailResponse.VerbInfo buildVerbInfo(Word word) {
        return verbRepository.findByWord(word)
                .map(verb -> WordDetailResponse.VerbInfo.builder()
                        .infinitive(verb.getInfinitive())
                        .pastParticiple(verb.getPastParticiple())
                        .simplePast(verb.getSimplePast())
                        .auxiliary(verb.getAuxiliary().name().toLowerCase())
                        .isSeparable(verb.getIsSeparable())
                        .isRegular(verb.getRegularity() == Verb.Regularity.REGULAR)
                        .conjugationTable(buildConjugationTable(verb))
                        .build())
                .orElse(null);
    }

    private Map<String, Map<String, String>> buildConjugationTable(Verb verb) {
        // TODO: populate from verb_forms table
        Map<String, Map<String, String>> table = new LinkedHashMap<>();

        // Present tense placeholder
        Map<String, String> present = new LinkedHashMap<>();
        present.put("ich", "");   // populated from DB
        present.put("du", "");
        present.put("er/sie/es", "");
        present.put("wir", "");
        present.put("ihr", "");
        present.put("sie/Sie", "");
        table.put("present", present);

        table.put("simple_past", new LinkedHashMap<>());
        table.put("perfect", new LinkedHashMap<>());
        table.put("future", new LinkedHashMap<>());
        table.put("konjunktiv_ii", new LinkedHashMap<>());

        return table;
    }
}
