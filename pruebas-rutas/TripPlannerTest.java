import net.smartbus.smt.routes.TripPlanner;
import net.smartbus.smt.routes.TripPlanner.*;
import java.nio.file.Files;
import java.util.*;

public class TripPlannerTest {
    static int passed=0;
    static Point p(double x,Integer stop){return new Point(0,x,stop,"P"+stop);}
    static Path path(long id,String direction,Point... points){return new Path(id,direction,List.of(points));}
    static void check(boolean ok,String description){if(!ok)throw new AssertionError(description);System.out.println("OK: "+description);passed++;}
    static List<Trip> find(List<Path> paths,Point a,Point b,boolean transfer){return TripPlanner.find(paths,a,b,.6,.35,transfer);}
    public static void main(String[] args)throws Exception{
        var a=p(0,1);var b=p(.01,2);var c=p(.02,3);var d=p(.03,4);
        var first=path(1,"IDA",a,b,c);var second=path(2,"IDA",c,d);
        check(find(List.of(first),a,c,false).size()==1,"directa entre dos paraderos");
        check(find(List.of(first),c,a,false).isEmpty(),"no recorre IDA al revés");
        check(find(List.of(first,path(1,"VUELTA",a,b,c)),a,c,false).size()==2,"conserva alternativas por sentido");
        check(find(List.of(first,second),a,d,true).stream().anyMatch(t->t.legs().size()==2),"transbordo viable");
        check(find(List.of(first,second),a,d,false).isEmpty(),"desactivar transbordos");
        check(find(List.of(first,path(2,"IDA",p(.025,7),d)),a,d,true).isEmpty(),"rechaza transbordo lejano");
        check(find(List.of(path(1,"IDA",p(0,null),b,c)),p(0,null),c,false).isEmpty(),"no inventa paraderos");
        check(find(List.of(first),p(0,999),c,false).isEmpty(),"respeta ID de paradero exacto");
        check(find(List.of(first),a,a,false).isEmpty(),"no propone subir y bajar en el mismo punto");
        check(find(List.of(path(3,"IDA",a,p(.005,null),b)),a,b,false).get(0).legs().get(0).rideKm()>1,"distancia acumulada del tramo");
        Map<String,TreeMap<Integer,Point>> groups=new LinkedHashMap<>();
        for(String row:Files.readAllLines(java.nio.file.Path.of(args[0])).subList(1,Files.readAllLines(java.nio.file.Path.of(args[0])).size())){
            String[] s=row.split(",",-1);groups.computeIfAbsent(s[0]+":"+s[1],k->new TreeMap<>()).put(Integer.parseInt(s[2]),new Point(Double.parseDouble(s[3]),Double.parseDouble(s[4]),s[5].isEmpty()?null:Integer.valueOf(s[5]),s[5]));
        }
        List<Path> paths=new ArrayList<>();for(var e:groups.entrySet()){String[] key=e.getKey().split(":");paths.add(new Path(Long.parseLong(key[0]),key[1],List.copyOf(e.getValue().values())));}
        int queries=0, direct=0, transfer=0;String example=null;
        for(Path route:paths){List<Point> stops=route.points().stream().filter(p->p.stopId()!=null).toList();if(stops.size()<2)continue;
            Point origin=stops.get(0),dest=stops.get(stops.size()-1);var trips=TripPlanner.find(paths,origin,dest,1,.35,true);queries++;
            if(trips.stream().noneMatch(t->t.legs().size()==1&&t.legs().get(0).path().equals(route)))throw new AssertionError("missing route "+route.routeId());
            for(Trip trip:trips){if(trip.walkStart()>1||trip.walkEnd()>1||trip.walkTransfer()>.35)throw new AssertionError("radius");if(trip.legs().size()==1)direct++;else transfer++;
                for(Leg leg:trip.legs()){if(leg.from()>=leg.to()||leg.board().stopId()==null||leg.alight().stopId()==null)throw new AssertionError("invalid leg");}}
        }
        check(queries==10,"10 sentidos originales: se encuentra recorrido directo y todos los tramos respetan límites");
        // Also exercise unconstrained locations on real data and verify rank order, transfer distances, stop IDs.
        for(int i=0;i<paths.size();i++)for(int j=0;j<paths.size();j++)if(i!=j){
            var x=paths.get(i);var y=paths.get(j);Point o=x.points().get(x.points().size()/4),z=y.points().get(y.points().size()*3/4);
            var trips=TripPlanner.find(paths,new Point(o.lat(),o.lng(),null,"origin"),new Point(z.lat(),z.lng(),null,"dest"),1,.35,true);
            double prev=-1;for(Trip t:trips){if(t.score()<prev||t.walkStart()>1||t.walkEnd()>1||t.walkTransfer()>.35)throw new AssertionError("ranking/radius");prev=t.score();if(t.legs().size()==2){transfer++;if(example==null)example="Ejemplo de fixture: "+t.legs().get(0).path().routeId()+" "+t.legs().get(0).path().direction()+" paraderos "+t.legs().get(0).board().stopId()+"→"+t.legs().get(0).alight().stopId()+"; "+t.legs().get(1).path().routeId()+" "+t.legs().get(1).path().direction()+" paraderos "+t.legs().get(1).board().stopId()+"→"+t.legs().get(1).alight().stopId();}}}
        check(transfer>0,"90 pares de puntos originales: alternativas con transbordo y ranking válido");
        System.out.println(example);System.out.println("Total: "+passed+" pruebas correctas");
    }
}
