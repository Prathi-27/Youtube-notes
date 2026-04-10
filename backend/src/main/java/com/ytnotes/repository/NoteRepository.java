package com.ytnotes.repository;

import com.ytnotes.model.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NoteRepository extends JpaRepository<Note, Long> {
    List<Note> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Note> findByUserIdAndVideoTitleContainingIgnoreCaseOrderByCreatedAtDesc(Long userId, String keyword);
}
