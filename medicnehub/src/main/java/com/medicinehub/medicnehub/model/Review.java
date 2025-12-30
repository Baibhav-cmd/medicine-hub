package com.medicinehub.medicnehub.model;


import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "reviews")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Review {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JsonIgnore
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne
    @JsonIgnore
    @JoinColumn(name = "medicine_id", nullable = false)
    private Medicine medicine;

    @Column(nullable = false)
    @JsonIgnore
    private Integer rating; // 1-5

    @Column(columnDefinition = "TEXT")
    @JsonIgnore
    private String comment;

    @Column(nullable = false)
    @JsonIgnore
    private LocalDateTime reviewDate = LocalDateTime.now();

    @Column(nullable = false)
    @JsonIgnore
    private Boolean verified = false;
}