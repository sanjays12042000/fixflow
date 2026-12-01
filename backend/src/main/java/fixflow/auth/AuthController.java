package fixflow.auth;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/auth") @CrossOrigin(origins = "http://localhost:5173")
public class AuthController {
    private final AuthService service;
    public AuthController(AuthService service) { this.service = service; }
    @PostMapping("/register") public AuthService.AuthResponse register(@Valid @RequestBody AuthService.RegisterRequest request) { return service.register(request); }
    @PostMapping("/login") public AuthService.AuthResponse login(@Valid @RequestBody AuthService.LoginRequest request) { return service.login(request); }
    @PostMapping("/admin/login") public AuthService.AuthResponse adminLogin(@Valid @RequestBody AuthService.LoginRequest request) { return service.adminLogin(request); }
    @PostMapping("/technician/login") public AuthService.AuthResponse technicianLogin(@Valid @RequestBody AuthService.LoginRequest request) { return service.technicianLogin(request); }
}
