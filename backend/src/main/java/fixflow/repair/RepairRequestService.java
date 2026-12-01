package fixflow.repair;

import fixflow.dto.RepairRequestCreate;
import fixflow.entity.Customer;
import fixflow.repository.CustomerRepository;
import fixflow.technician.Technician;
import fixflow.technician.TechnicianRepository;
import fixflow.repair.history.RepairHistory;
import fixflow.repair.history.RepairHistoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
public class RepairRequestService {
    private static final Set<String> ALLOWED_STATUSES = Set.of(
            "PENDING", "ASSIGNED", "IN_PROGRESS", "CANCELLED");

    private final RepairRequestRepository repairRequestRepository;
    private final CustomerRepository customerRepository;
    private final TechnicianRepository technicianRepository;
    private final RepairHistoryRepository historyRepository;

    public RepairRequestService(
            RepairRequestRepository repairRequestRepository,
            CustomerRepository customerRepository,
            TechnicianRepository technicianRepository,
            RepairHistoryRepository historyRepository) {

        this.repairRequestRepository = repairRequestRepository;
        this.customerRepository = customerRepository;
        this.technicianRepository = technicianRepository;
        this.historyRepository = historyRepository;
    }

    public RepairRequest createRepairRequest(
            Long customerId,
            RepairRequest repairRequest) {

        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        repairRequest.setCustomer(customer);

        repairRequest.setStatus("PENDING");
        RepairRequest saved = repairRequestRepository.save(repairRequest);
        historyRepository.save(new RepairHistory(saved, "PENDING", "Repair request created"));
        return saved;
    }

    public RepairRequest createRepairRequest(RepairRequestCreate request) {
        if (request.customerId() == null) {
            throw new IllegalArgumentException("Customer is required");
        }
        RepairRequest repairRequest = new RepairRequest();
        repairRequest.setProductName(request.productName().trim());
        repairRequest.setIssueDescription(request.issueDescription().trim());
        return createRepairRequest(request.customerId(), repairRequest);
    }

    public List<RepairRequest> getAllRepairRequests() {
        return repairRequestRepository.findAll();
    }

    public List<RepairRequest> getTechnicianComplaints(String email) {
        return repairRequestRepository.findByTechnicianEmailIgnoreCaseOrderByRequestDateDesc(email);
    }

    public List<RepairRequest> getCustomerComplaints(String email) {
        return repairRequestRepository.findByCustomerEmailIgnoreCaseOrderByRequestDateDesc(email);
    }

    public RepairRequest getCustomerComplaint(Long id, String email) {
        return repairRequestRepository.findByIdAndCustomerEmailIgnoreCase(id, email)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));
    }

    public RepairRequest createCustomerComplaint(String email, RepairRequestCreate request) {
        Customer customer = customerRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException("Customer profile not found"));
        RepairRequest repairRequest = new RepairRequest();
        repairRequest.setProductName(request.productName().trim());
        repairRequest.setIssueDescription(request.issueDescription().trim());
        repairRequest.setCustomer(customer);
        repairRequest.setStatus("PENDING");
        RepairRequest saved = repairRequestRepository.save(repairRequest);
        historyRepository.save(new RepairHistory(saved, "PENDING", "Complaint submitted"));
        return saved;
    }

    public List<RepairHistory> getCustomerComplaintHistory(Long id, String email) {
        RepairRequest complaint = getCustomerComplaint(id, email);
        return historyRepository.findByRepairRequestId(complaint.getId());
    }

    public RepairRequest getRepairRequestById(Long id) {
        return repairRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Repair request not found"));
    }

    @Transactional
    public RepairRequest updateRepairStatus(Long id, String status) {
        RepairRequest repairRequest = getRepairRequestById(id);
        String normalizedStatus = status == null ? "" : status.trim().toUpperCase();
        if (!ALLOWED_STATUSES.contains(normalizedStatus)) {
            throw new IllegalArgumentException("Invalid repair status: " + status);
        }
        repairRequest.setStatus(normalizedStatus);
        RepairRequest saved = repairRequestRepository.save(repairRequest);
        historyRepository.save(new RepairHistory(saved, normalizedStatus, null));
        return saved;
    }

    @Transactional
    public RepairRequest assignTechnician(Long id, Long technicianId) {
        RepairRequest repairRequest = getRepairRequestById(id);
        Technician technician = technicianRepository.findById(technicianId)
                .orElseThrow(() -> new RuntimeException("Technician not found"));
        repairRequest.setTechnician(technician);
        repairRequest.setStatus("ASSIGNED");
        RepairRequest saved = repairRequestRepository.save(repairRequest);
        historyRepository.save(new RepairHistory(saved, "ASSIGNED", "Assigned to " + technician.getName()));
        return saved;
    }

    @Transactional
    public RepairRequest startTechnicianWork(Long id, String technicianEmail) {
        RepairRequest repairRequest = getAssignedComplaint(id, technicianEmail);
        if (!"ASSIGNED".equals(repairRequest.getStatus())) {
            throw new IllegalArgumentException("Only assigned complaints can be started");
        }
        repairRequest.setStatus("IN_PROGRESS");
        RepairRequest saved = repairRequestRepository.save(repairRequest);
        historyRepository.save(new RepairHistory(saved, "IN_PROGRESS", "Technician started work"));
        return saved;
    }

    @Transactional
    public RepairRequest submitTechnicianCompletion(Long id, String technicianEmail, String note) {
        RepairRequest repairRequest = getAssignedComplaint(id, technicianEmail);
        if (!"IN_PROGRESS".equals(repairRequest.getStatus())) {
            throw new IllegalArgumentException("Only in-progress complaints can be completed");
        }
        String normalizedNote = note == null ? "" : note.trim();
        if (normalizedNote.isEmpty()) {
            throw new IllegalArgumentException("A work completion note is required");
        }
        repairRequest.setStatus("WORK_COMPLETED");
        RepairRequest saved = repairRequestRepository.save(repairRequest);
        historyRepository.save(new RepairHistory(
                saved, "WORK_COMPLETED", "Technician report: " + normalizedNote));
        return saved;
    }

    @Transactional
    public RepairRequest completeRepairForCustomer(Long id, String message) {
        RepairRequest repairRequest = getRepairRequestById(id);
        if (!"WORK_COMPLETED".equals(repairRequest.getStatus())) {
            throw new IllegalArgumentException("Technician must finish the work before notifying the customer");
        }
        String normalizedMessage = message == null ? "" : message.trim();
        if (normalizedMessage.isEmpty()) {
            throw new IllegalArgumentException("A completion message for the customer is required");
        }
        repairRequest.setStatus("COMPLETED");
        RepairRequest saved = repairRequestRepository.save(repairRequest);
        historyRepository.save(new RepairHistory(saved, "COMPLETED", normalizedMessage));
        return saved;
    }

    private RepairRequest getAssignedComplaint(Long id, String technicianEmail) {
        RepairRequest repairRequest = getRepairRequestById(id);
        Technician assignedTechnician = repairRequest.getTechnician();
        if (assignedTechnician == null || !assignedTechnician.getEmail().equalsIgnoreCase(technicianEmail)) {
            throw new IllegalArgumentException("Complaint is not assigned to this technician");
        }
        return repairRequest;
    }

    public void deleteRepairRequest(Long id) {
        RepairRequest repairRequest = getRepairRequestById(id);
        historyRepository.deleteAll(historyRepository.findByRepairRequestId(repairRequest.getId()));
        repairRequestRepository.deleteById(id);
    }
}
