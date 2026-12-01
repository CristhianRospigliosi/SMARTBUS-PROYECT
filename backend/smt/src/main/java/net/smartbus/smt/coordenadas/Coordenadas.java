package net.smartbus.smt.coordenadas;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import net.smartbus.smt.routes.Routes;
import net.smartbus.smt.paradero.Paradero;
import net.smartbus.smt.enums.Sentido;


@Data 
@AllArgsConstructor 
@NoArgsConstructor 
@Entity 
@Table(name="coordenadas")
public class Coordenadas {
    @Id 
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name="id_coordenada")
    private Long idCoordenada;

    @OneToOne(optional=false)
    @JoinColumn(name = "id_paradero", nullable = false)
    private Paradero paradero;

    @ManyToOne (optional=false)
    @JoinColumn(name = "idRuta", nullable = false)
    private Routes ruta;

    @Column(name="latitud")
    private BigDecimal latitud;

    @Column(name="longitud")
    private BigDecimal longitud;

    @Column(name="orden")
    private Long orden;

    @Enumerated(EnumType.STRING)
    @Column(name="sentido", nullable = false)
    private Sentido sentido;
    
}
