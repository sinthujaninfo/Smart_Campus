package com.sliit.bookingmodule.service;

import com.sliit.bookingmodule.dto.TechnicianDto;
import com.sliit.bookingmodule.entity.AppUser;
import com.sliit.bookingmodule.enums.UserRole;
import com.sliit.bookingmodule.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class UserDirectoryService {

    private final UserRepository userRepository;

    public UserDirectoryService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PostConstruct
    public void ensureDefaultUsers() {
        if (!userRepository.findByRoleAndActiveTrue(UserRole.TECHNICIAN).isEmpty()) {
            return;
        }

        LocalDateTime now = LocalDateTime.now();
        userRepository.saveAll(List.of(
                new AppUser("student-1", "Student User", "student@campus.edu", "password123", UserRole.STUDENT, "Campus University", "+94000000001", true, now, now),
                new AppUser("admin-1", "Admin User", "admin@campus.edu", "password123", UserRole.ADMINISTRATOR, "Campus University", "+94000000002", true, now, now),
                new AppUser("tech-1", "Technician User", "tech@campus.edu", "password123", UserRole.TECHNICIAN, "Campus University", "+94000000003", true, now, now),
                new AppUser("tech-2", "Technician Two", "tech2@campus.edu", "password123", UserRole.TECHNICIAN, "Campus University", "+94000000004", true, now, now),
                new AppUser("tech-3", "Technician Three", "tech3@campus.edu", "password123", UserRole.TECHNICIAN, "Campus University", "+94000000005", true, now, now)
        ));
    }

    public List<TechnicianDto> getTechnicians() {
        return userRepository.findByRoleAndActiveTrue(UserRole.TECHNICIAN).stream()
                .map(u -> new TechnicianDto(u.getId(), u.getName(), u.getEmail()))
                .toList();
    }
}

