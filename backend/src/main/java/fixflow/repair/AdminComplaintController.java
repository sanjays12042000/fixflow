package fixflow.repair;

import fixflow.dto.CompletionMessage;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/complaints")
public class AdminComplaintController {
    private final RepairRequestService service;

    public AdminComplaintController(RepairRequestService service) {
        this.service = service;
    }

    @GetMapping
    public List<RepairRequest> findAll() {
        return service.getAllRepairRequests();
    }

    @GetMapping("/{id}")
    public RepairRequest findById(@PathVariable Long id) {
        return service.getRepairRequestById(id);
    }

    @PutMapping("/{id}/status")
    public RepairRequest updateStatus(@PathVariable Long id, @RequestParam String status) {
        return service.updateRepairStatus(id, status);
    }

    @PutMapping("/{id}/assign")
    public RepairRequest assignTechnician(@PathVariable Long id, @RequestParam Long technicianId) {
        return service.assignTechnician(id, technicianId);
    }

    @PutMapping("/{id}/complete")
    public RepairRequest completeForCustomer(
            @PathVariable Long id,
            @Valid @RequestBody CompletionMessage completion) {
        return service.completeRepairForCustomer(id, completion.message());
    }
}
