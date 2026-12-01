
package fixflow.warranty;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface WarrantyRepository extends JpaRepository<Warranty, Long> {

    // Find warranty using serial number
    Optional<Warranty> findBySerialNumber(String serialNumber);

}
