package net.smartbus.smt.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data 
@AllArgsConstructor 
public class UserResponse {
    int status;
    String username;
    String dni;
    Long id_usuario;
    String nombre;
    String apellido;
    String email;
    String numero;
}
