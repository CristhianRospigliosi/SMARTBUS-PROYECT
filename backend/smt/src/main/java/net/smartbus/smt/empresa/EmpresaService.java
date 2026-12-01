package net.smartbus.smt.empresa;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import net.smartbus.smt.emp_rut_dto.CoordenadaGeoDTO;
import net.smartbus.smt.emp_rut_dto.EmpresaResponse;
import net.smartbus.smt.emp_rut_dto.EmpresaResponse1;
import net.smartbus.smt.routes.RoutesRepository;
import net.smartbus.smt.routes.Routes;
import net.smartbus.smt.emp_rut_dto.RoutesDTO;
import net.smartbus.smt.coordenadas.CoordenadasRepository;
import java.util.ArrayList;

@Service 
public class EmpresaService {
    private final EmpresaRepository empresaRepository;
    private final RoutesRepository routesRepository;
    private final CoordenadasRepository coordenadasRepository;

    public EmpresaService(
            EmpresaRepository empresaRepository,
            RoutesRepository routesRepository,
            CoordenadasRepository coordenadasRepository){
        this.empresaRepository = empresaRepository;
        this.routesRepository = routesRepository;
        this.coordenadasRepository = coordenadasRepository;
    }
    
    public EmpresaResponse EmpresaSearch(){
        List<Empresa> lista = empresaRepository.findAll();
        
        return new EmpresaResponse(1,lista);
    }

    public EmpresaResponse1 searchRoutes(Long data){

        var bussines = empresaRepository.findById(data);
        if(bussines.isEmpty()){ return new EmpresaResponse1(0,null,null, "no se encontro empresa");}
        Empresa empresa = bussines.get();

        var rutas = routesRepository.findByEmpresa(empresa,
                                                    Sort.by("idRuta").ascending());
        if(rutas.isEmpty()){return new EmpresaResponse1(1,empresa,null, "no se encontraron rutas");}
        List<Routes> routes = rutas;
        
        List<RoutesDTO> ruta_respuesta = new ArrayList<>();
        for(Routes ruta : routes){
            var list_Coordenadas = coordenadasRepository.buscarPorRuta(ruta.getIdRuta());
            if(list_Coordenadas.isEmpty()){return new EmpresaResponse1(1,empresa,null, "no se encontraron rutas");}
            List<CoordenadaGeoDTO> coordenadas = list_Coordenadas;
            RoutesDTO routesDTO = new RoutesDTO();
            routesDTO.setRoute(ruta);
            routesDTO.setCoordenada(coordenadas);
            ruta_respuesta.add(routesDTO);
        }
        return new EmpresaResponse1(1,empresa,ruta_respuesta, "todo bien");
    }
}
