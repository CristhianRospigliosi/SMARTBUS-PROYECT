
package net.smartbus.smt.coordenadas;

import java.util.List;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import net.smartbus.smt.enums.Sentido;
import net.smartbus.smt.emp_rut_dto.CoordenadaGeoDTO;

@Repository
public class CoordenadasRepository {

    private final JdbcTemplate jdbc;

    public CoordenadasRepository(
            @Qualifier("geoJdbcTemplate") JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    

    public List<CoordenadaGeoDTO> buscarPorRuta(Long idRuta) {

        if (idRuta == null || idRuta <= 0) {
            throw new IllegalArgumentException("ID de ruta no válido");
        }

        int clave = Math.toIntExact(idRuta);

        String sql = """
            SELECT id_coordenada, latitud, longitud,
                id_ruta, sentido, id_paradero, orden
            FROM public.coordenadas
            WHERE id_ruta = ?
            ORDER BY sentido, orden
            """;

        return jdbc.query(sql, (rs, rowNum) ->
            new CoordenadaGeoDTO(
                rs.getInt("id_coordenada"),
                rs.getBigDecimal("latitud"),
                rs.getBigDecimal("longitud"),
                rs.getInt("id_ruta"),
                Sentido.valueOf(rs.getString("sentido")),
                rs.getObject("id_paradero", Integer.class),
                rs.getInt("orden")
            ),
            clave
        );
    }

}
