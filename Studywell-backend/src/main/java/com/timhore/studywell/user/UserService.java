package com.timhore.studywell.user;

import com.timhore.studywell.security.CurrentUser;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final CurrentUser currentUser;

    public User getMe() {
        return currentUser.get();
    }

    public User updateMe(User request) {

        User user = currentUser.get();

        user.setFullName(request.getFullName());

        return userRepository.save(user);
    }
}