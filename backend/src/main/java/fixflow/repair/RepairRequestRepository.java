package fixflow.repair;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface RepairRequestRepository
        extends JpaRepository<RepairRequest, Long> {
    List<RepairRequest> findByCustomerEmailIgnoreCaseOrderByRequestDateDesc(String email);
    Optional<RepairRequest> findByIdAndCustomerEmailIgnoreCase(Long id, String email);
    List<RepairRequest> findByTechnicianEmailIgnoreCaseOrderByRequestDateDesc(String email);
    List<RepairRequest> findByTechnicianId(Long technicianId);
}