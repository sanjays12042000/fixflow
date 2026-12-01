package fixflow.parts;
import fixflow.dto.SparePartRequest;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class SparePartService {
    private final SparePartRepository repository;
    public SparePartService(SparePartRepository repository) { this.repository = repository; }
    public SparePart create(SparePartRequest data) {
        SparePart part = new SparePart();
        return updateFields(part, data);
    }
    public SparePart create(SparePart data) {
        return create(new SparePartRequest(data.getPartName(), data.getDescription(), data.getQuantity(), data.getPrice()));
    }
    public List<SparePart> findAll() { return repository.findAll(); }
    public SparePart findById(Long id) { return repository.findById(id).orElseThrow(() -> new RuntimeException("Spare part not found")); }
    public SparePart update(Long id, SparePartRequest data) {
        SparePart part = findById(id);
        return updateFields(part, data);
    }
    public SparePart update(Long id, SparePart data) {
        return update(id, new SparePartRequest(data.getPartName(), data.getDescription(), data.getQuantity(), data.getPrice()));
    }
    private SparePart updateFields(SparePart part, SparePartRequest data) {
        part.setPartName(data.partName().trim());
        part.setDescription(data.description());
        part.setQuantity(data.quantity());
        part.setPrice(data.price());
        return repository.save(part);
    }
    public void delete(Long id) { repository.deleteById(id); }
    public SparePart adjustStock(Long id, int quantity) {
        if (quantity < 0) throw new IllegalArgumentException("Stock quantity cannot be negative");
        SparePart part = findById(id);
        part.setQuantity(quantity);
        return repository.save(part);
    }
}
