package net.smartbus.smt.emp_rut_dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import net.smartbus.smt.routes.Routes;
import java.util.List;

@Data 
@NoArgsConstructor 
@AllArgsConstructor
public class RoutesDTO {
    private Routes route;
    private List<CoordenadaGeoDTO> coordenada;
}
