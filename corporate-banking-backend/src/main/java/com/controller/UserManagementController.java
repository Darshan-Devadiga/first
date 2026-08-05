package com.controller;

import com.bean.User;
import com.repository.UserRepository;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public")
@CrossOrigin
public class UserManagementController {
    private final UserRepository userRepository;

    public UserManagementController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/check-user/{username}")
    public String checkUserStatus(@PathVariable String username) {
        try {
            User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
            
            return String.format("User '%s' exists and is %s (Role: %s)", 
                username, 
                user.isActive() ? "ACTIVE" : "INACTIVE",
                user.getRole());
        } catch (Exception e) {
            return "Error checking user: " + e.getMessage();
        }
    }

    @PostMapping("/activate-user/{username}")
    public String activateUser(@PathVariable String username) {
        try {
            User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
            
            user.setActive(true);
            userRepository.save(user);
            
            return String.format("User '%s' has been activated successfully", username);
        } catch (Exception e) {
            return "Error activating user: " + e.getMessage();
        }
    }

    @GetMapping("/list-users")
    public String listAllUsers() {
        try {
            StringBuilder result = new StringBuilder("All users:\n");
            userRepository.findAll().forEach(user -> {
                result.append(String.format("- %s (%s) - %s\n", 
                    user.getUsername(), 
                    user.getRole(), 
                    user.isActive() ? "ACTIVE" : "INACTIVE"));
            });
            return result.toString();
        } catch (Exception e) {
            return "Error listing users: " + e.getMessage();
        }
    }

    @PostMapping("/create-admin")
    public String createAdminUser() {
        try {
            // Check if admin already exists
            var existingAdmins = userRepository.findAll().stream()
                .filter(user -> user.getUsername().equals("admin"))
                .toList();
            
            if (!existingAdmins.isEmpty()) {
                // Deactivate all existing admin users
                existingAdmins.forEach(admin -> {
                    admin.setActive(false);
                    userRepository.save(admin);
                });
            }
            
            // Check if admin user exists (active or inactive)
            var adminUser = userRepository.findByUsername("admin").orElse(null);
            
            if (adminUser != null) {
                // Activate existing admin user
                adminUser.setActive(true);
                userRepository.save(adminUser);
                return "Admin user activated successfully (username: admin, password: admin123)";
            }
            
            // Create new admin user
            User admin = new User();
            admin.setUsername("admin");
            admin.setEmail("admin@corpbank.com");
            admin.setPassword(new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder().encode("admin123"));
            admin.setRole(com.enums.Role.ADMIN);
            admin.setActive(true);
            userRepository.save(admin);
            
            return "Admin user created successfully (username: admin, password: admin123)";
        } catch (Exception e) {
            return "Error creating admin: " + e.getMessage();
        }
    }

    @PostMapping("/cleanup-duplicates")
    public String cleanupDuplicateUsers() {
        try {
            StringBuilder result = new StringBuilder("Duplicate cleanup:\n");
            
            // Find all users with duplicate usernames
            var allUsers = userRepository.findAll();
            var usernames = allUsers.stream().map(User::getUsername).collect(java.util.stream.Collectors.toSet());
            
            for (String username : usernames) {
                var duplicates = allUsers.stream()
                    .filter(user -> user.getUsername().equals(username))
                    .collect(java.util.stream.Collectors.toList());
                
                if (duplicates.size() > 1) {
                    // Keep the first one (most recent), deactivate others
                    for (int i = 1; i < duplicates.size(); i++) {
                        duplicates.get(i).setActive(false);
                        userRepository.save(duplicates.get(i));
                    }
                    result.append(String.format("- Deactivated %d duplicate users for username '%s'\n", 
                        duplicates.size() - 1, username));
                }
            }
            
            return result.toString();
        } catch (Exception e) {
            return "Error cleaning duplicates: " + e.getMessage();
        }
    }
}
