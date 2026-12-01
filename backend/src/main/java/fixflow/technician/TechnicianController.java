package fixflow.technician;
import fixflow.dto.TechnicianRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/technicians")
@CrossOrigin(origins = "http://localhost:5173")
public class TechnicianController {
    private final TechnicianService service;
    public TechnicianController(TechnicianService service) { this.service = service; }
    @PostMapping public Technician create(@Valid @RequestBody TechnicianRequest technician) { return service.create(technician); }
    @GetMapping public List<Technician> findAll() { return service.findAll(); }
    @GetMapping("/{id}") public Technician findById(@PathVariable Long id) { return service.findById(id); }
    @PutMapping("/{id}") public Technician update(@PathVariable Long id, @Valid @RequestBody TechnicianRequest technician) { return service.update(id, technician); }
    @DeleteMapping("/{id}") public void delete(@PathVariable Long id) { service.delete(id); }
}
