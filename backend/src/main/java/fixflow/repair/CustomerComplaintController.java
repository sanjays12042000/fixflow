package fixflow.repair;

import fixflow.dto.RepairRequestCreate;
import fixflow.repair.history.RepairHistory;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/customer/complaints")
public class CustomerComplaintController {
    private final RepairRequestService service;

    public CustomerComplaintController(RepairRequestService service) {
        this.service = service;
    }

    @PostMapping
    public RepairRequest create(Authentication authentication,
                                @Valid @RequestBody RepairRequestCreate request) {
        return service.createCustomerComplaint(authentication.getName(), request);
    }

    @GetMapping
    public List<RepairRequest> findMine(Authentication authentication) {
        return service.getCustomerComplaints(authentication.getName());
    }

    @GetMapping("/{id}")
    public RepairRequest findMineById(@PathVariable Long id, Authentication authentication) {
        return service.getCustomerComplaint(id, authentication.getName());
    }

    @GetMapping("/{id}/history")
    public List<RepairHistory> history(@PathVariable Long id, Authentication authentication) {
        return service.getCustomerComplaintHistory(id, authentication.getName());
    }
}
