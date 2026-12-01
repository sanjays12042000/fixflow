package fixflow.service;

import fixflow.dto.CustomerRequest;
import fixflow.entity.Customer;
import fixflow.repository.CustomerRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    public Customer saveCustomer(CustomerRequest request) {
        if (customerRepository.existsByEmailIgnoreCase(request.email())) {
            throw new IllegalArgumentException("A customer with this email already exists");
        }
        Customer customer = new Customer();
        customer.setName(request.name().trim());
        customer.setEmail(request.email().trim());
        customer.setPhone(request.phone().trim());
        return customerRepository.save(customer);
    }

    public Customer saveCustomer(Customer customer) {
        return saveCustomer(new CustomerRequest(customer.getName(), customer.getEmail(), customer.getPhone()));
    }

    // Get All Customers
    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    // Get Customer By ID
    public Customer getCustomerById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Customer not found: " + id));
    }

    // Delete Customer
    public void deleteCustomer(Long id) {
        customerRepository.deleteById(id);
    }

    public Customer updateCustomer(Long id, CustomerRequest request) {
        Customer customer = getCustomerById(id);
        if (customerRepository.existsByEmailIgnoreCaseAndIdNot(request.email(), id)) {
            throw new IllegalArgumentException("A customer with this email already exists");
        }
        customer.setName(request.name().trim());
        customer.setEmail(request.email().trim());
        customer.setPhone(request.phone().trim());
        return customerRepository.save(customer);
    }

    public Customer updateCustomer(Long id, Customer updatedCustomer) {
        return updateCustomer(id, new CustomerRequest(
                updatedCustomer.getName(), updatedCustomer.getEmail(), updatedCustomer.getPhone()));
    }
}
