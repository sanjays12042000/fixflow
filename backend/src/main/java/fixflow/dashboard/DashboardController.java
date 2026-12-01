package fixflow.dashboard;
import fixflow.parts.SparePartRepository;
import fixflow.repository.CustomerRepository;
import fixflow.repair.RepairRequestRepository;
import fixflow.warranty.WarrantyRepository;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.Map;

@RestController @RequestMapping("/api/dashboard") @CrossOrigin(origins = "http://localhost:5173")
public class DashboardController {
    private final CustomerRepository customers;
    private final RepairRequestRepository repairs;
    private final SparePartRepository parts;
    private final WarrantyRepository warranties;
    public DashboardController(CustomerRepository customers, RepairRequestRepository repairs, SparePartRepository parts, WarrantyRepository warranties) {
        this.customers = customers; this.repairs = repairs; this.parts = parts; this.warranties = warranties;
    }
    @GetMapping("/stats")
    public Map<String, Long> stats() {
        var repairList = repairs.findAll();
        long activeWarranties = warranties.findAll().stream()
                .filter(w -> w.getWarrantyExpiryDate() != null && !w.getWarrantyExpiryDate().isBefore(LocalDate.now())).count();
        long availableParts = parts.findAll().stream().filter(p -> p.getQuantity() != null && p.getQuantity() > 0).count();
        return Map.of(
                "totalCustomers", customers.count(),
                "totalRepairs", repairs.count(),
                "pendingRepairs", repairList.stream().filter(r -> "PENDING".equals(r.getStatus())).count(),
                "inProgressRepairs", repairList.stream().filter(r -> "IN_PROGRESS".equals(r.getStatus())).count(),
                "completedRepairs", repairList.stream().filter(r -> "COMPLETED".equals(r.getStatus())).count(),
                "activeWarranties", activeWarranties,
                "availableParts", availableParts
        );
    }
}
