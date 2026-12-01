package fixflow.repair;

import fixflow.dto.CompletionMessage;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/technician/complaints")
public class TechnicianComplaintController {
    private final RepairRequestService service;

    public TechnicianComplaintController(RepairRequestService service) {
        this.service = service;
    }

    @GetMapping
    public List<RepairRequest> findAssigned(Authentication authentication) {
        return service.getTechnicianComplaints(authentication.getName());
    }

    @PutMapping("/{id}/start")
    public RepairRequest startWork(@PathVariable Long id, Authentication authentication) {
        return service.startTechnicianWork(id, authentication.getName());
    }

    @PutMapping("/{id}/complete")
    public RepairRequest submitCompletion(
            @PathVariable Long id,
            @Valid @RequestBody CompletionMessage completion,
            Authentication authentication) {
        return service.submitTechnicianCompletion(id, authentication.getName(), completion.message());
    }
}
