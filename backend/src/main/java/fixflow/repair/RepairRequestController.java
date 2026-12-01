package fixflow.repair;

import fixflow.dto.RepairRequestCreate;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/repairs")
@CrossOrigin(origins = "http://localhost:5173")
public class RepairRequestController {

    private final RepairRequestService repairRequestService;

    public RepairRequestController(
            RepairRequestService repairRequestService) {
        this.repairRequestService = repairRequestService;
    }

    // Create repair request
    @PostMapping
    public RepairRequest createRepairRequest(
            @RequestParam(required = false) Long customerId,
            @Valid @RequestBody RepairRequestCreate request) {
        Long effectiveCustomerId = customerId != null ? customerId : request.customerId();
        return repairRequestService.createRepairRequest(new RepairRequestCreate(
                effectiveCustomerId, request.productName(), request.issueDescription()));
    }

    // Get all repair requests
    @GetMapping
    public List<RepairRequest> getAllRepairRequests() {
        return repairRequestService.getAllRepairRequests();
    }

    // Get repair request by ID
    @GetMapping("/{id}")
    public RepairRequest getRepairRequestById(
            @PathVariable Long id) {

        return repairRequestService.getRepairRequestById(id);
    }

    @PutMapping("/{id}/status")
public RepairRequest updateRepairStatus(
        @PathVariable Long id,
        @RequestParam String status) {
    return repairRequestService.updateRepairStatus(id, status);
}

        @PutMapping("/{id}/assign")
        public RepairRequest assignTechnician(
                @PathVariable Long id,
                @RequestParam Long technicianId) {
            return repairRequestService.assignTechnician(id, technicianId);
        }

        @DeleteMapping("/{id}")
        public void deleteRepairRequest(@PathVariable Long id) {
            repairRequestService.deleteRepairRequest(id);
        }
}