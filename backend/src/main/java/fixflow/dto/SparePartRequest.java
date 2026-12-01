package fixflow.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record SparePartRequest(
        @NotBlank @Size(max = 160) String partName,
        @Size(max = 2000) String description,
        @Min(0) Integer quantity,
        @DecimalMin(value = "0.0", inclusive = true) BigDecimal price
) {}
