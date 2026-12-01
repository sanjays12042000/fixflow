package fixflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record WarrantyRequest(
        Long customerId,
        @NotBlank @Size(max = 160) String productName,
        @NotBlank @Size(max = 120) String serialNumber,
        @NotNull LocalDate purchaseDate,
        @NotNull LocalDate warrantyExpiryDate
) {}
