package net.smartbus.smt.routes;

import java.util.*;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import net.smartbus.smt.coordenadas.CoordenadasRepository;
import net.smartbus.smt.emp_rut_dto.CoordenadaGeoDTO;
import net.smartbus.smt.paradero.ParaderoRepository;
import net.smartbus.smt.enums.Sentido;

@RestController
@RequestMapping("/api/v2")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
public class RouteRecommendationController {
    private final RoutesRepository routes;
    private final CoordenadasRepository coordinates;
    private final ParaderoRepository stops;
    public RouteRecommendationController(RoutesRepository routes, CoordenadasRepository coordinates, ParaderoRepository stops) {
        this.routes=routes; this.coordinates=coordinates; this.stops=stops;
    }
    public record Request(Double inicioLat,Double inicioLng,Double finLat,Double finLng,Integer radioMetros,Boolean transbordos,Integer inicioParadero,Integer finParadero) {}
    private record Source(Routes route,List<CoordenadaGeoDTO> geometry) {}
    private static boolean valid(Double v,double limit){return v!=null && Double.isFinite(v) && Math.abs(v)<=limit;}
    private static long meters(double km){return Math.round(km*1000);}
    private static double rounded(double km){return Math.round(km*100.0)/100.0;}
    @GetMapping("/paraderos")
    public Map<String,Object> paraderos(){
        List<Map<String,Object>> result=new ArrayList<>();
        for(var p:stops.findAll()){
            Map<String,Object> row=new LinkedHashMap<>();
            row.put("id_paradero",p.getIdParadero());row.put("nombre",p.getNombreParadero());
            row.put("latitud",p.getLatitud());row.put("longitud",p.getLongitud());result.add(row);
        }
        return Map.of("status",1,"paraderos",result);
    }
    @PostMapping("/recomendar-ruta")
    public Map<String,Object> recommend(@RequestBody Request r){
        if(!valid(r.inicioLat(),90)||!valid(r.finLat(),90)||!valid(r.inicioLng(),180)||!valid(r.finLng(),180))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Coordenadas no válidas");
        int radius=r.radioMetros()==null?500:r.radioMetros();
        if(radius<100||radius>1500) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Radio permitido: 100 a 1500 metros");
        Map<Integer,String> stopNames=new HashMap<>();
        for(var s:stops.findAll()) if(s.getIdParadero()!=null && s.getIdParadero()<=Integer.MAX_VALUE)
            stopNames.put(s.getIdParadero().intValue(),s.getNombreParadero()==null?"Paradero #"+s.getIdParadero():s.getNombreParadero());
        List<TripPlanner.Path> paths=new ArrayList<>();
        Map<TripPlanner.Path,Source> sources=new IdentityHashMap<>();
        for(Routes route:routes.findAll(Sort.by("idRuta"))){
            // Retains the existing PostgreSQL lookup by id_ruta; ISAM is available to the optimizer.
            List<CoordenadaGeoDTO> all=coordinates.buscarPorRuta(route.getIdRuta());
            for(Sentido direction:Sentido.values()){
                List<CoordenadaGeoDTO> pts=all.stream().filter(p->p.getSentido()==direction)
                    .filter(p->p.getLatitud()!=null && p.getLongitud()!=null && p.getOrden()!=null)
                    .sorted(Comparator.comparing(CoordenadaGeoDTO::getOrden)).toList();
                List<TripPlanner.Point> geometry=pts.stream().map(p->{
                    Integer id=p.getIdParadero();
                    boolean confirmed=id!=null && stopNames.containsKey(id);
                    return new TripPlanner.Point(p.getLatitud().doubleValue(),p.getLongitud().doubleValue(),confirmed?id:null,confirmed?stopNames.get(id):null);
                }).toList();
                var path=new TripPlanner.Path(route.getIdRuta(),direction.name(),geometry);
                paths.add(path);sources.put(path,new Source(route,pts));
            }
        }
        if((r.inicioParadero()!=null && !stopNames.containsKey(r.inicioParadero())) || (r.finParadero()!=null && !stopNames.containsKey(r.finParadero())))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Paradero no registrado");
        var origin=new TripPlanner.Point(r.inicioLat(),r.inicioLng(),r.inicioParadero(),"Inicio");
        var destination=new TripPlanner.Point(r.finLat(),r.finLng(),r.finParadero(),"Destino");
        List<TripPlanner.Trip> trips=TripPlanner.find(paths,origin,destination,radius/1000.0,0.0,false);
        List<Map<String,Object>> payload=new ArrayList<>();
        for(var trip:trips){
            List<Map<String,Object>> legs=new ArrayList<>();
            StringJoiner names=new StringJoiner(" → ");
            StringJoiner id=new StringJoiner("|");
            for(var leg:trip.legs()){
                Source source=sources.get(leg.path());Routes route=source.route();
                Map<String,Object> item=new LinkedHashMap<>();
                item.put("id_ruta",route.getIdRuta());item.put("nombre_ruta",route.getNombre_ruta());
                item.put("nombre_empresa",route.getEmpresa()==null?null:route.getEmpresa().getNombre_empresa());
                item.put("imagen_url",route.getImagen());item.put("sentido",leg.path().direction());
                item.put("distancia",rounded(leg.rideKm()));item.put("subida",point(leg.board()));item.put("bajada",point(leg.alight()));
                item.put("coordenadas",source.geometry().subList(leg.from(),leg.to()+1));
                legs.add(item);names.add(route.getNombre_ruta());
                id.add(route.getIdRuta()+":"+leg.path().direction()+":"+leg.from()+":"+leg.to());
            }
            Map<String,Object> row=new LinkedHashMap<>(legs.get(0));
            row.put("id_opcion",id.toString());row.put("nombre_ruta",names.toString());row.put("tramos",legs);
            row.put("transbordos",legs.size()-1);row.put("distancia",rounded(trip.rideKm()));
            row.put("duracion","No calculada");row.put("distancia_inicio_m",meters(trip.walkStart()));
            row.put("distancia_destino_m",meters(trip.walkEnd()));row.put("distancia_transbordo_m",meters(trip.walkTransfer()));
            row.put("distancia_caminata_m",meters(trip.walkKm()));row.put("paraderos_confirmados",true);
            row.put("origen",point(origin));row.put("destino",point(destination));payload.add(row);
        }
        return Map.of("status",payload.isEmpty()?0:1,"rutas",payload,"message",payload.isEmpty()?
            "No hay una ruta directa con paraderos registrados dentro de "+radius+" m de ambos puntos, en el sentido correcto. Prueba con otro lugar o paradero cercano.":"Rutas directas calculadas con recorridos y paraderos registrados.");
    }
    private static Map<String,Object> point(TripPlanner.Point p){
        Map<String,Object> m=new LinkedHashMap<>();m.put("latitud",p.lat());m.put("longitud",p.lng());m.put("id_paradero",p.stopId());m.put("nombre",p.name());return m;
    }
}
