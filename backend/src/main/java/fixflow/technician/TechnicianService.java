
package fixflow.technician;

import fixflow.auth.User;
import fixflow.auth.UserRepository;
import fixflow.dto.TechnicianRequest;
import fixflow.repair.RepairRequestRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TechnicianService {

    private final TechnicianRepository repository;
    private final UserRepository userRepository;
    private final RepairRequestRepository repairRequestRepository;
    private final PasswordEncoder passwordEncoder;

    public TechnicianService(
            TechnicianRepository repository,
            UserRepository userRepository,
            RepairRequestRepository repairRequestRepository,
            PasswordEncoder passwordEncoder) {

        this.repository = repository;
        this.userRepository = userRepository;
        this.repairRequestRepository = repairRequestRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // CREATE TECHNICIAN
    @Transactional
    public Technician create(TechnicianRequest data) {

        String email = normalizeEmail(data.email());

        if (userRepository.findByEmailIgnoreCase(email).isPresent()) {
            throw new IllegalArgumentException(
                    "Email already belongs to an account");
        }

        String password = requirePassword(data.password());

        Technician technician = new Technician();

        technician.setName(data.name().trim());
        technician.setEmail(email);
        technician.setPhone(data.phone());
        technician.setDepartment(data.department().trim());

        Technician saved = repository.save(technician);

        User user = new User();

        user.setUsername(uniqueUsername(data.name().trim(), email));
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole("TECHNICIAN");

        userRepository.save(user);

        return saved;
    }

    // GET ALL TECHNICIANS
    public List<Technician> findAll() {
        return repository.findAll();
    }

    // GET TECHNICIAN BY ID
    public Technician findById(Long id) {

        return repository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Technician not found"));
    }

    // UPDATE TECHNICIAN
    @Transactional
    public Technician update(Long id, TechnicianRequest data) {

        Technician technician = findById(id);

        String oldEmail = technician.getEmail();
        String email = normalizeEmail(data.email());

        User user = userRepository
                .findByEmailIgnoreCase(oldEmail)
                .orElse(null);

        if (user != null && !"TECHNICIAN".equals(user.getRole())) {
            throw new IllegalArgumentException(
                    "Technician account is invalid");
        }

        // Check whether the new email already exists
        User existingUser = userRepository
                .findByEmailIgnoreCase(email)
                .orElse(null);

        if (existingUser != null &&
                (user == null ||
                        !existingUser.getId().equals(user.getId()))) {

            throw new IllegalArgumentException(
                    "Email already belongs to an account");
        }

        // Create login account if it does not exist
        if (user == null) {

            String password = requirePassword(data.password());

            user = new User();

            user.setUsername(
                    uniqueUsername(data.name().trim(), email));

            user.setPassword(
                    passwordEncoder.encode(password));

            user.setRole("TECHNICIAN");

        } else if (data.password() != null &&
                !data.password().isBlank()) {

            user.setPassword(
                    passwordEncoder.encode(
                            requirePassword(data.password())));
        }

        technician.setName(data.name().trim());
        technician.setEmail(email);
        technician.setPhone(data.phone());
        technician.setDepartment(data.department().trim());

        user.setEmail(email);

        userRepository.save(user);

        return repository.save(technician);
    }

    // DELETE TECHNICIAN
    @Transactional
    public void delete(Long id) {

        Technician technician = findById(id);

        List<fixflow.repair.RepairRequest> assigned =
                repairRequestRepository.findByTechnicianId(id);

        assigned.forEach(repair ->
                repair.setTechnician(null));

        repairRequestRepository.saveAll(assigned);

        userRepository.findByEmailIgnoreCase(technician.getEmail())
                .filter(user ->
                        "TECHNICIAN".equals(user.getRole()))
                .ifPresent(userRepository::delete);

        repository.delete(technician);
    }

    // NORMALIZE EMAIL
    private String normalizeEmail(String email) {

        return email.trim().toLowerCase();
    }

    // VALIDATE PASSWORD
    private String requirePassword(String password) {

        if (password == null ||
                password.length() < 8 ||
                password.length() > 120) {

            throw new IllegalArgumentException(
                    "Technician password must be between 8 and 120 characters");
        }

        return password;
    }

    // GENERATE UNIQUE USERNAME
    private String uniqueUsername(String name, String email) {

        if (!userRepository.existsByUsernameIgnoreCase(name)) {
            return name;
        }

        if (!userRepository.existsByUsernameIgnoreCase(email)) {
            return email;
        }

        throw new IllegalArgumentException(
                "Could not create a unique technician username");
    }
}
