package fixflow.controller;

import fixflow.dto.CustomerRequest;
import fixflow.entity.Customer;
import fixflow.service.CustomerService;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import fixflow.repository.CustomerRepository;

@RestController
@RequestMapping("/api/customers")
@CrossOrigin(origins = "http://localhost:5173")
public class CustomerController {

    private final CustomerService customerService;
    private final CustomerRepository customerRepository;

    public CustomerController(CustomerService customerService, CustomerRepository customerRepository) {
        this.customerService = customerService;
        this.customerRepository = customerRepository;
    }

    // Create Customer
    @PostMapping
    public Customer createCustomer(@Valid @RequestBody CustomerRequest customer) {
        return customerService.saveCustomer(customer);
    }

    // Get All Customers
    @GetMapping
    public List<Customer> getAllCustomers(@RequestParam(required = false) String search) {
        if (search != null && !search.isBlank()) {
            return customerRepository.findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(search, search);
        }
        return customerService.getAllCustomers();
    }

    // Get Customer By ID
    @GetMapping("/{id}")
    public Customer getCustomerById(@PathVariable Long id) {
        return customerService.getCustomerById(id);
    }

    // Delete Customer
    @DeleteMapping("/{id}")
    public String deleteCustomer(@PathVariable Long id) {
        customerService.deleteCustomer(id);
        return "Customer deleted successfully";
    }

    // update customer
    @PutMapping("/{id}")
    public Customer updateCustomer(
            @PathVariable Long id,
            @Valid @RequestBody CustomerRequest customer) {

        return customerService.updateCustomer(id, customer);
    }
}