package fixflow;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CustomerComplaintFlowTests {
    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    @Test
    void customersCanOnlyTrackTheirOwnComplaintsAndCannotOpenAdminQueue() throws Exception {
        String customerToken = registerCustomer("customer-" + UUID.randomUUID());
        String otherCustomerToken = registerCustomer("customer-" + UUID.randomUUID());

        String complaintResponse = mockMvc.perform(post("/api/customer/complaints")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "productName": "Laptop",
                                  "issueDescription": "Won't power on",
                                  "customerId": 999999
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn().getResponse().getContentAsString();
        long complaintId = objectMapper.readTree(complaintResponse).get("id").asLong();

        mockMvc.perform(get("/api/customer/complaints")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(complaintId));

        mockMvc.perform(get("/api/customer/complaints/{id}", complaintId)
                        .header("Authorization", "Bearer " + otherCustomerToken))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/admin/complaints")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());
    }

    private String registerCustomer(String username) throws Exception {
        String response = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new RegisterPayload(
                                username, username + "@example.test", "CustomerPassword123", null))))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        JsonNode json = objectMapper.readTree(response);
        return json.get("token").asText();
    }

    private record RegisterPayload(String username, String email, String password, String phone) {}
}
