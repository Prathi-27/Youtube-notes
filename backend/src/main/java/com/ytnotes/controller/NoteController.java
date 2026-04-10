package com.ytnotes.controller;

import com.ytnotes.model.Note;
import com.ytnotes.model.User;
import com.ytnotes.repository.NoteRepository;
import com.ytnotes.repository.UserRepository;
import com.ytnotes.service.AISummarizerService;
import com.ytnotes.service.YouTubeTranscriptService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notes")
@RequiredArgsConstructor
public class NoteController {

    private final NoteRepository noteRepository;
    private final UserRepository userRepository;
    private final YouTubeTranscriptService transcriptService;
    private final AISummarizerService summarizerService;

    private User getAuthenticatedUser() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof UserDetails) {
            String email = ((UserDetails) principal).getUsername();
            return userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        }
        throw new RuntimeException("Unauthorized");
    }

    @PostMapping
    public ResponseEntity<Note> createNote(@RequestBody CreateNoteRequest request) {
        User user = getAuthenticatedUser();
        
        String title = summarizerService.extractTitle(request.getVideoUrl());
        String transcript = transcriptService.fetchTranscript(request.getVideoUrl());
        String summary = summarizerService.summarize(transcript);
        String keyPoints = summarizerService.extractKeyPoints(transcript);

        Note note = new Note();
        note.setVideoUrl(request.getVideoUrl());
        note.setVideoTitle(title);
        note.setTranscript(transcript);
        note.setSummaryNotes(summary);
        note.setKeyPoints(keyPoints);
        note.setUser(user);

        return ResponseEntity.ok(noteRepository.save(note));
    }

    @GetMapping
    public ResponseEntity<List<Note>> getUserNotes(@RequestParam(required = false) String search) {
        User user = getAuthenticatedUser();
        List<Note> notes;
        if (search != null && !search.isEmpty()) {
            notes = noteRepository.findByUserIdAndVideoTitleContainingIgnoreCaseOrderByCreatedAtDesc(user.getId(), search);
        } else {
            notes = noteRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        }
        return ResponseEntity.ok(notes);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getNote(@PathVariable Long id) {
        User user = getAuthenticatedUser();
        Note note = noteRepository.findById(id).orElse(null);
        if (note == null || !note.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(404).body("Note not found or you don't have access");
        }
        return ResponseEntity.ok(note);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateNote(@PathVariable Long id, @RequestBody UpdateNoteRequest request) {
        User user = getAuthenticatedUser();
        Note note = noteRepository.findById(id).orElse(null);
        if (note == null || !note.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(404).body("Note not found");
        }
        note.setSummaryNotes(request.getSummaryNotes());
        note.setKeyPoints(request.getKeyPoints());
        return ResponseEntity.ok(noteRepository.save(note));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteNote(@PathVariable Long id) {
        User user = getAuthenticatedUser();
        Note note = noteRepository.findById(id).orElse(null);
        if (note == null || !note.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(404).body("Note not found");
        }
        noteRepository.delete(note);
        return ResponseEntity.ok("Note deleted");
    }
}

@Data
class CreateNoteRequest {
    private String videoUrl;
}

@Data
class UpdateNoteRequest {
    private String summaryNotes;
    private String keyPoints;
}
