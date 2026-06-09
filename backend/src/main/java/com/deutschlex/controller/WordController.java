package com.deutschlex.controller;

import com.deutschlex.dto.WordDetailResponse;
import com.deutschlex.dto.SearchResponse;
import com.deutschlex.service.WordService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Tag(name = "Words", description = "German word lookup and analysis")
public class WordController {

    private final WordService wordService;

    @GetMapping("/word/{word}")
    @Operation(summary = "Get full lexical info for any German word")
    public ResponseEntity<WordDetailResponse> getWord(
            @Parameter(description = "Any German word e.g. Haus, spielen, schön")
            @PathVariable String word) {
        return ResponseEntity.ok(wordService.getWordDetail(word));
    }

    @GetMapping("/noun/{word}")
    @Operation(summary = "Get noun details with full declension table")
    public ResponseEntity<WordDetailResponse> getNoun(@PathVariable String word) {
        return ResponseEntity.ok(wordService.getNounDetail(word));
    }

    @GetMapping("/verb/{word}")
    @Operation(summary = "Get verb conjugation tables")
    public ResponseEntity<WordDetailResponse> getVerb(@PathVariable String word) {
        return ResponseEntity.ok(wordService.getVerbDetail(word));
    }

    @GetMapping("/adjective/{word}")
    @Operation(summary = "Get adjective comparison forms")
    public ResponseEntity<WordDetailResponse> getAdjective(@PathVariable String word) {
        return ResponseEntity.ok(wordService.getAdjectiveDetail(word));
    }

    @GetMapping("/search")
    @Operation(summary = "Autocomplete search for German words")
    public ResponseEntity<List<SearchResponse>> search(
            @Parameter(description = "Search query")
            @RequestParam String q,
            @RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(wordService.search(q, limit));
    }
}
