package com.controller;

import com.dto.CreateUserRequest;
import com.dto.StatusUpdateRequest;
import com.dto.UserDto;
import com.service.UserService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin
public class AdminController {
    private final UserService userService;
    private final com.repository.UserRepository userRepository;

    public AdminController(UserService userService, com.repository.UserRepository userRepository) {
        this.userService = userService;
        this.userRepository = userRepository;
    }

    @PostMapping("/register")
    @PreAuthorize("hasRole('ADMIN')")
    public UserDto createUser(@RequestBody CreateUserRequest request) {
        return userService.createUser(request.getUsername(), request.getEmail(), request.getPassword(), request.getRole());
    }

    @GetMapping("/users")
    public List<UserDto> getAllUsers() {
        return userService.getAllUsers();
    }

    @PutMapping("/users/{id}/status")
    public UserDto updateUserStatus(@PathVariable String id, @RequestBody StatusUpdateRequest request) {
        return userService.updateStatus(id, request.isActive());
    }

    @PostMapping("/activate-user/{username}")
    public String activateUser(@PathVariable String username) {
        try {
            com.bean.User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
            
            user.setActive(true);
            userRepository.save(user);
            
            return "User " + username + " has been activated successfully";
        } catch (Exception e) {
            return "Error activating user: " + e.getMessage();
        }
    }

    @GetMapping("/check-user/{username}")
    public String checkUserStatus(@PathVariable String username) {
        try {
            com.bean.User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
            
            return "User " + username + " exists and is " + (user.isActive() ? "ACTIVE" : "INACTIVE");
        } catch (Exception e) {
            return "Error checking user: " + e.getMessage();
        }
    }
}
