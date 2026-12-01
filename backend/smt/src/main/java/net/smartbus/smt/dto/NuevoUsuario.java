package net.smartbus.smt.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class NuevoUsuario {
    @NotBlank(message = "El DNI es obligatorio")
    private String dni;
    @NotBlank(message = "El nombre es obligatorio")
    private String name;
    @NotBlank(message = "El apellido es obligatorio")
    private String apellido;
    @NotBlank(message = "El nombre de usuario es obligatorio")
    private String username;
    @NotBlank(message = "El numero es obligatorio")
    private String numero;
    @NotBlank(message = "El correo es obligatorio") 
    private String email;
    @NotBlank(message = "El campo es obligatorio")
    private String password;
}
