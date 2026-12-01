package net.smartbus.smt.routes;


import net.smartbus.smt.empresa.Empresa;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor 
@NoArgsConstructor 
@Data 
@Entity(name="ruta")
public class Routes {
    @Id 
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name="id_ruta") 
    private Long idRuta;

    @ManyToOne 
    @JoinColumn(name = "id_empresa", nullable = false)
    private Empresa empresa;
    
    @Column(name="nombre_ruta")
    private String nombre_ruta;

    @Column(name="dstrto_orgen")
    private String origen;

    @Column(name="dstrto_dstno")
    private String destino;

    @Column(name="dstncia_km")
    private Long distancia;

    @Column(name="drcion_estmda")
    private String duracion;

    @Column(name="imagen_url")
    private String imagen;
}
