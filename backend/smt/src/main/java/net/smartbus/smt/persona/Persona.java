package net.smartbus.smt.persona;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Column;

@AllArgsConstructor 
@NoArgsConstructor 
@Data 
@Entity 
@Table(name = "persona")
public class Persona {
    @Id 
    private String DNI;

    @Column(nullable = false)
    private String numero;

    @Column (nullable = false)
    private String nombre;

    @Column(nullable = false)
    private String apellido;
}
