package net.smartbus.smt.emp_rut_dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import net.smartbus.smt.enums.Sentido;

@AllArgsConstructor 
@NoArgsConstructor 
@Data 
public class CoordenadaGeoDTO {
    private Integer idCoordenada;
    private BigDecimal latitud;
    private BigDecimal longitud;
    private Integer idRuta;
    private Sentido sentido;
    private Integer idParadero;
    private Integer orden;
}
