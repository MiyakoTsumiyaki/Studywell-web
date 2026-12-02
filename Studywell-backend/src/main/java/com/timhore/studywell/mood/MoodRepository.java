package com.timhore.studywell.mood;

import com.timhore.studywell.user.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MoodRepository extends JpaRepository<MoodEntry, Long> {

    List<MoodEntry> findByUser(User user);

}