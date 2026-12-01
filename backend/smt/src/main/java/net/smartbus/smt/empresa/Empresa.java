package net.smartbus.smt.empresa;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor 
@NoArgsConstructor 
@Data 
@Entity 
@Table(name="empresa")
public class Empresa {

    @Id 
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id_empresa;

    @Column(name="ruc")
    private String ruc;

    @Column(name="nombre")
    private String nombre_empresa;

    @Column(name="telefono")
    private String numero;

    @Column(name="email")
    private String email;

    @Column(name="pg_web", nullable = true)
    private String pg_web;
}
