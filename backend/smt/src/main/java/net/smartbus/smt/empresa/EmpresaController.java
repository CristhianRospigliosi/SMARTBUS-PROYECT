package net.smartbus.smt.empresa;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import net.smartbus.smt.emp_rut_dto.EmpresaResponse;
import net.smartbus.smt.emp_rut_dto.EmpresaResponse1;;

@RestController 
@RequestMapping("/api/v2")
@CrossOrigin(origins = "http://localhost:3000")
public class EmpresaController {
    @Autowired 
    private EmpresaRepository empresaRepository;

    @Autowired 
    private EmpresaService empresaService;

    @GetMapping("/empresas") 
    public ResponseEntity<EmpresaResponse> searchEmpresas(){
        EmpresaResponse response = empresaService.EmpresaSearch();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/empresa/{id_empresa}")
    public ResponseEntity<EmpresaResponse1> searchEmpRoutes(@PathVariable("id_empresa") Long data){
        EmpresaResponse1 response = empresaService.searchRoutes(data);
        return ResponseEntity.ok(response);
    }
}
