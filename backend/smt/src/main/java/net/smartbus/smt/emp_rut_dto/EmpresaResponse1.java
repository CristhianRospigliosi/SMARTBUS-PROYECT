package net.smartbus.smt.emp_rut_dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import net.smartbus.smt.empresa.Empresa;
import java.util.List;

@AllArgsConstructor 
@NoArgsConstructor 
@Data 
public class EmpresaResponse1 {
    private int status;
    private Empresa empresa;
    private List<RoutesDTO> rutas;
    private String message;
}
