package net.smartbus.smt.emp_rut_dto;

import net.smartbus.smt.empresa.Empresa;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@AllArgsConstructor 
@NoArgsConstructor 
@Data 
public class EmpresaResponse {
    private int status;
    private List<Empresa> empresas;
}
