package fixflow.repair.history;

import fixflow.repair.RepairRequest;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "repair_history")
public class RepairHistory {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne @JoinColumn(name = "repair_request_id") private RepairRequest repairRequest;
    private String status;
    @Column(columnDefinition = "TEXT") private String notes;
    private LocalDateTime updatedAt = LocalDateTime.now();

    public RepairHistory() {}
    public RepairHistory(RepairRequest repairRequest, String status, String notes) {
        this.repairRequest = repairRequest;
        this.status = status;
        this.notes = notes;
    }
    public Long getId() { return id; }
    public RepairRequest getRepairRequest() { return repairRequest; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
