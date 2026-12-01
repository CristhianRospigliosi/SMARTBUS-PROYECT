package net.smartbus.smt.user;
import net.smartbus.smt.persona.Persona;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor 
@NoArgsConstructor 
@Data 
@Entity 
@Table(name="usuario")
public class Users {
    @Id 
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id_usuario;

    @OneToOne(optional=false)
    @JoinColumn(name = "DNI", nullable = false)
    private Persona persona;

    @Column(name = "nombre_usuario")
    private String username;

    @Column(name = "correo")
    private String email;

    @Column(name = "contrasena")
    private String password;
}
