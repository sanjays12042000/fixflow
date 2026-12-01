
package fixflow.warranty;

import fixflow.dto.WarrantyRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/warranties")
@CrossOrigin(origins = "http://localhost:5173")
public class WarrantyController {

    private final WarrantyService service;

    public WarrantyController(WarrantyService service) {
        this.service = service;
    }

    // CREATE WARRANTY
    @PostMapping
    public Warranty create(
            @RequestParam(required = false) Long customerId,
            @Valid @RequestBody WarrantyRequest warranty) {

        Long effectiveCustomerId = customerId != null
                ? customerId
                : warranty.customerId();

        WarrantyRequest request = new WarrantyRequest(
                effectiveCustomerId,
                warranty.productName(),
                warranty.serialNumber(),
                warranty.purchaseDate(),
                warranty.warrantyExpiryDate()
        );

        return service.create(request);
    }

    // GET ALL WARRANTIES
    @GetMapping
    public List<Warranty> findAll() {
        return service.findAll();
    }

    // GET WARRANTY BY ID
    @GetMapping("/{id}")
    public Warranty findById(@PathVariable Long id) {
        return service.findById(id);
    }

    // CHECK WARRANTY BY SERIAL NUMBER
    @GetMapping("/check")
    public Warranty check(@RequestParam String serialNumber) {
        return service.check(serialNumber);
    }

    // DELETE WARRANTY
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
