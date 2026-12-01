package fixflow.repair.history;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/repair-history")
@CrossOrigin(origins = "http://localhost:5173")
public class RepairHistoryController {
    private final RepairHistoryRepository repository;
    private final fixflow.repair.RepairRequestRepository repairRepository;
    public RepairHistoryController(RepairHistoryRepository repository,
                                   fixflow.repair.RepairRequestRepository repairRepository) {
        this.repository = repository;
        this.repairRepository = repairRepository;
    }
    @GetMapping public List<RepairHistory> findAll() { return repository.findAll(); }
    @GetMapping("/{repairId}") public List<RepairHistory> findByRepair(@PathVariable Long repairId) { return repository.findByRepairRequestId(repairId); }
    @PostMapping("/{repairId}/notes")
    public RepairHistory addNotes(@PathVariable Long repairId,
                                  @RequestParam String notes) {
        fixflow.repair.RepairRequest repair = repairRepository.findById(repairId)
                .orElseThrow(() -> new IllegalArgumentException("Repair request not found"));
        RepairHistory history = new RepairHistory(repair, repair.getStatus(), notes);
        return repository.save(history);
    }
}
