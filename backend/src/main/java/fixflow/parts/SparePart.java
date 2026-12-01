package fixflow.parts;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "spare_parts")
public class SparePart {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    private String partName;
    @Column(columnDefinition = "TEXT") private String description;
    private Integer quantity;
    private BigDecimal price;
    public Long getId() { return id; }
    public String getPartName() { return partName; }
    public void setPartName(String partName) { this.partName = partName; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
}
