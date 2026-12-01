package net.smartbus.smt.paradero;

import java.math.BigDecimal;

import jakarta.persistence.Id;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data 
@AllArgsConstructor 
@NoArgsConstructor 
@Entity 
@Table(name="paradero")
public class Paradero {
    @Id 
    @GeneratedValue(strategy =  GenerationType.IDENTITY)
    @Column(name="id_paradero")
    private Long idParadero;

    @Column(name="nombre")
    private String nombreParadero;

    @Column(name="latitud")
    private BigDecimal latitud;

    @Column(name="longitud")
    private BigDecimal longitud;

}
