package fixflow.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminAccountInitializer implements CommandLineRunner {
    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final String username;
    private final String email;
    private final String password;

    public AdminAccountInitializer(
            UserRepository repository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.username:}") String username,
            @Value("${app.admin.email:}") String email,
            @Value("${app.admin.password:}") String password) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.username = username;
        this.email = email;
        this.password = password;
    }

    @Override
    public void run(String... args) {
        boolean configured = !username.isBlank() || !email.isBlank() || !password.isBlank();
        if (!configured) {
            return;
        }
        if (username.isBlank() || email.isBlank() || password.length() < 12) {
            throw new IllegalStateException(
                    "Configure ADMIN_USERNAME, ADMIN_EMAIL, and ADMIN_PASSWORD (at least 12 characters) together");
        }

        User user = repository.findByEmailIgnoreCase(email.trim()).orElse(null);
        if (user != null) {
            if (!"ADMIN".equals(user.getRole())) {
                throw new IllegalStateException("Configured admin email belongs to a non-admin account");
            }
            return;
        }
        if (repository.existsByUsernameIgnoreCase(username.trim())) {
            throw new IllegalStateException("Configured admin username is already in use");
        }

        user = new User();
        user.setUsername(username.trim());
        user.setEmail(email.trim().toLowerCase());
        user.setPassword(passwordEncoder.encode(password));
        user.setRole("ADMIN");
        repository.save(user);
    }
}
