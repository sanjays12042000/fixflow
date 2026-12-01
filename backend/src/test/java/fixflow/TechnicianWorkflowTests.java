package fixflow;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import fixflow.auth.JwtService;
import fixflow.auth.User;
import fixflow.auth.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TechnicianWorkflowTests {
    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtService jwtService;

    @Test
    void technicianCompletesAssignedWorkAndAdminNotifiesCustomer() throws Exception {
        String customerToken = registerCustomer();
        String adminToken = createAdminToken();
        String suffix = UUID.randomUUID().toString();

        String technicianResponse = mockMvc.perform(post("/api/technicians")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new TechnicianPayload(
                                "Repair Tech " + suffix.substring(0, 8),
                                "tech-" + suffix + "@example.test",
                                "TechnicianPassword123",
                                "5550100",
                                "Electronics"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.department").value("Electronics"))
                .andReturn().getResponse().getContentAsString();
        long technicianId = objectMapper.readTree(technicianResponse).get("id").asLong();
        String technicianEmail = objectMapper.readTree(technicianResponse).get("email").asText();
        String technicianToken = loginTechnician(technicianEmail);

        String complaintResponse = mockMvc.perform(post("/api/customer/complaints")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "productName": "Laptop",
                                  "issueDescription": "Battery is not charging"
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        long complaintId = objectMapper.readTree(complaintResponse).get("id").asLong();

        mockMvc.perform(put("/api/admin/complaints/{id}/assign", complaintId)
                        .param("technicianId", String.valueOf(technicianId))
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ASSIGNED"));

        mockMvc.perform(get("/api/technician/complaints")
                        .header("Authorization", "Bearer " + technicianToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(complaintId));

        mockMvc.perform(put("/api/technician/complaints/{id}/start", complaintId)
                        .header("Authorization", "Bearer " + technicianToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"));

        mockMvc.perform(put("/api/technician/complaints/{id}/complete", complaintId)
                        .header("Authorization", "Bearer " + technicianToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"message":"Replaced the faulty battery and tested charging."}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("WORK_COMPLETED"));

        mockMvc.perform(put("/api/admin/complaints/{id}/complete", complaintId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"message":"Your laptop has been repaired and is ready for collection."}
                                """))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        String customerHistory = mockMvc.perform(get("/api/customer/complaints/{id}/history", complaintId)
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        JsonNode history = objectMapper.readTree(customerHistory);
        boolean containsCustomerMessage = false;
        for (JsonNode entry : history) {
            if ("COMPLETED".equals(entry.path("status").asText())
                    && "Your laptop has been repaired and is ready for collection."
                            .equals(entry.path("notes").asText())) {
                containsCustomerMessage = true;
                break;
            }
        }
        org.junit.jupiter.api.Assertions.assertTrue(containsCustomerMessage);

        mockMvc.perform(get("/api/admin/complaints")
                        .header("Authorization", "Bearer " + technicianToken))
                .andExpect(status().isForbidden());
    }

    private String registerCustomer() throws Exception {
        String username = "customer-" + UUID.randomUUID();
        String response = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CustomerPayload(
                                username, username + "@example.test", "CustomerPassword123"))))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(response).get("token").asText();
    }

    private String createAdminToken() {
        String suffix = UUID.randomUUID().toString();
        User admin = new User();
        admin.setUsername("admin-" + suffix);
        admin.setEmail("admin-" + suffix + "@example.test");
        admin.setPassword(passwordEncoder.encode("AdminPassword123"));
        admin.setRole("ADMIN");
        return jwtService.generateToken(userRepository.save(admin));
    }

    private String loginTechnician(String email) throws Exception {
        String response = mockMvc.perform(post("/api/auth/technician/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginPayload(email, "TechnicianPassword123"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("TECHNICIAN"))
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(response).get("token").asText();
    }

    private record CustomerPayload(String username, String email, String password) {}
    private record TechnicianPayload(String name, String email, String password, String phone, String department) {}
    private record LoginPayload(String email, String password) {}
}
