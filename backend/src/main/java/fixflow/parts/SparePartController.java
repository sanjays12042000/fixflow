package fixflow.parts;
import fixflow.dto.SparePartRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/api/parts") @CrossOrigin(origins = "http://localhost:5173")
public class SparePartController {
    private final SparePartService service;
    public SparePartController(SparePartService service) { this.service = service; }
    @PostMapping public SparePart create(@Valid @RequestBody SparePartRequest part) { return service.create(part); }
    @GetMapping public List<SparePart> findAll() { return service.findAll(); }
    @PutMapping("/{id}") public SparePart update(@PathVariable Long id, @Valid @RequestBody SparePartRequest part) { return service.update(id, part); }
    @DeleteMapping("/{id}") public void delete(@PathVariable Long id) { service.delete(id); }
    @PutMapping("/{id}/stock")
    public SparePart updateStock(@PathVariable Long id, @RequestParam int quantity) {
        return service.adjustStock(id, quantity);
    }
}
