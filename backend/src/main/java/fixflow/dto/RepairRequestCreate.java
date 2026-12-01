package fixflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RepairRequestCreate(
        Long customerId,

        @NotBlank(message = "Product name is required")
        @Size(max = 160, message = "Product name must not exceed 160 characters")
        String productName,

        @NotBlank(message = "Issue description is required")
        @Size(max = 2000, message = "Issue description must not exceed 2000 characters")
        String issueDescription
) {}
