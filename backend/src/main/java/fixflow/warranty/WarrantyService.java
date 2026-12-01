
package fixflow.warranty;

import fixflow.dto.WarrantyRequest;
import fixflow.entity.Customer;
import fixflow.repository.CustomerRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WarrantyService {

    private final WarrantyRepository repository;
    private final CustomerRepository customerRepository;

    public WarrantyService(
            WarrantyRepository repository,
            CustomerRepository customerRepository) {

        this.repository = repository;
        this.customerRepository = customerRepository;
    }

    // CREATE WARRANTY
    @Transactional
    public Warranty create(WarrantyRequest data) {

        if (data.customerId() == null) {
            throw new IllegalArgumentException("Customer is required");
        }

        if (data.productName() == null || data.productName().isBlank()) {
            throw new IllegalArgumentException("Product name is required");
        }

        if (data.serialNumber() == null || data.serialNumber().isBlank()) {
            throw new IllegalArgumentException("Serial number is required");
        }

        if (data.purchaseDate() == null || data.warrantyExpiryDate() == null) {
            throw new IllegalArgumentException("Purchase and expiry dates are required");
        }

        String serialNumber = data.serialNumber().trim();

        if (repository.findBySerialNumber(serialNumber).isPresent()) {
            throw new IllegalArgumentException(
                    "A warranty with this serial number already exists");
        }

        if (data.warrantyExpiryDate().isBefore(data.purchaseDate())) {
            throw new IllegalArgumentException(
                    "Warranty expiry date must not be before purchase date");
        }

        Customer customer = customerRepository.findById(data.customerId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Customer not found"));

        Warranty warranty = new Warranty();

        warranty.setProductName(data.productName().trim());
        warranty.setSerialNumber(serialNumber);
        warranty.setPurchaseDate(data.purchaseDate());
        warranty.setWarrantyExpiryDate(data.warrantyExpiryDate());
        warranty.setCustomer(customer);

        return repository.save(warranty);
    }

    // CREATE WARRANTY USING CUSTOMER ID
    public Warranty create(Long customerId, Warranty warranty) {

        WarrantyRequest request = new WarrantyRequest(
                customerId,
                warranty.getProductName(),
                warranty.getSerialNumber(),
                warranty.getPurchaseDate(),
                warranty.getWarrantyExpiryDate()
        );

        return create(request);
    }

    // GET ALL WARRANTIES
    public List<Warranty> findAll() {
        return repository.findAll();
    }

    // GET WARRANTY BY ID
    public Warranty findById(Long id) {

        return repository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Warranty not found"));
    }

    // CHECK WARRANTY USING SERIAL NUMBER
    public Warranty check(String serialNumber) {

        if (serialNumber == null || serialNumber.isBlank()) {
            throw new IllegalArgumentException("Serial number is required");
        }

        return repository.findBySerialNumber(serialNumber.trim())
                .orElseThrow(() ->
                        new IllegalArgumentException("Warranty not found"));
    }

    // COUNT ACTIVE WARRANTIES
    public long countActive() {

        return repository.findAll()
                .stream()
                .filter(Warranty::isActive)
                .count();
    }

    // DELETE WARRANTY
    @Transactional
    public void delete(Long id) {

        if (!repository.existsById(id)) {
            throw new IllegalArgumentException("Warranty not found");
        }

        repository.deleteById(id);
    }
}
