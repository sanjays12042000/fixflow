package fixflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CompletionMessage(
        @NotBlank @Size(max = 2000) String message
) {}
