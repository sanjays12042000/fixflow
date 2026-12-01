package fixflow.auth;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import fixflow.entity.Customer;
import fixflow.repository.CustomerRepository;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final CustomerRepository customerRepository;

    public AuthService(UserRepository repository, PasswordEncoder passwordEncoder,
                       JwtService jwtService, CustomerRepository customerRepository) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.customerRepository = customerRepository;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (repository.findByEmailIgnoreCase(email).isPresent()) {
            throw new IllegalArgumentException("Email already registered");
        }
        if (repository.existsByUsernameIgnoreCase(request.username().trim())) {
            throw new IllegalArgumentException("Username already registered");
        }
        User user = new User();
        user.setUsername(request.username().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));
        String requestedRole = request.role();
        if (requestedRole != null && !"CUSTOMER".equalsIgnoreCase(requestedRole)) {
            throw new IllegalArgumentException("Public registration supports CUSTOMER only");
        }
        user.setRole("CUSTOMER");
        repository.save(user);

        Customer customer = customerRepository.findByEmailIgnoreCase(email)
                .orElseGet(Customer::new);
        customer.setName(user.getUsername());
        customer.setEmail(email);
        customer.setPhone(request.phone());
        customerRepository.save(customer);

        return new AuthResponse(jwtService.generateToken(user), user.getUsername(), user.getEmail(), user.getRole());
    }

    public AuthResponse login(LoginRequest request) {
        User user = repository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new RuntimeException("Invalid credentials"));
        if (!passwordEncoder.matches(request.password(), user.getPassword())) throw new RuntimeException("Invalid credentials");
        return new AuthResponse(jwtService.generateToken(user), user.getUsername(), user.getEmail(), user.getRole());
    }

    public AuthResponse adminLogin(LoginRequest request) {
        AuthResponse response = login(request);
        if (!"ADMIN".equals(response.role())) {
            throw new IllegalArgumentException("Invalid admin credentials");
        }
        return response;
    }

    public AuthResponse technicianLogin(LoginRequest request) {
        AuthResponse response = login(request);
        if (!"TECHNICIAN".equals(response.role())) {
            throw new IllegalArgumentException("Invalid technician credentials");
        }
        return response;
    }

    public record RegisterRequest(
            @NotBlank @Size(min = 2, max = 80) String username,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 8, max = 120) String password,
            @Size(max = 30) String phone,
            String role) {}
    public record LoginRequest(@NotBlank @Email String email,
                               @NotBlank String password) {}
    public record AuthResponse(String token, String username, String email, String role) {}
}
