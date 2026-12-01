import net.smartbus.smt.routes.TripPlanner;
import net.smartbus.smt.routes.TripPlanner.*;
import java.nio.file.Files;
import java.util.*;
public class SoloDirectasTest {
    static List<Trip> direct(List<Path> paths, Point a, Point b) { return TripPlanner.find(paths,a,b,.5,0,false); }
    static void check(boolean b,String s) { if(!b) throw new AssertionError(s); System.out.println("OK: "+s); }
    static Point p(double x,Integer id){return new Point(0,x,id,"P"+id);}
    public static void main(String[] args) throws Exception {
        Point a=p(0,1), b=p(.01,2), c=p(.02,3);
        Path x=new Path(1,"IDA",List.of(a,b)), y=new Path(2,"IDA",List.of(b,c));
        check(direct(List.of(x,y),a,c).isEmpty(),"rechaza un viaje que requiere dos buses");
        check(direct(List.of(x,y),a,b).size()==1,"conserva el viaje directo");
        check(direct(List.of(x),b,a).isEmpty(),"no invierte el sentido");
        check(direct(List.of(x),p(-.005,null),b).isEmpty(),"rechaza subida a más de 500 m");
        check(direct(List.of(x),p(-.004,null),b).size()==1,"admite subida dentro de 500 m");
        Map<String,TreeMap<Integer,Point>> groups=new LinkedHashMap<>();
        for(String row:Files.readAllLines(java.nio.file.Path.of(args[0])).stream().skip(1).toList()){
            String[] s=row.split(",",-1);groups.computeIfAbsent(s[0]+":"+s[1],k->new TreeMap<>()).put(Integer.parseInt(s[2]),new Point(Double.parseDouble(s[3]),Double.parseDouble(s[4]),s[5].isEmpty()?null:Integer.valueOf(s[5]),s[5]));
        }
        List<Path> paths=new ArrayList<>(); for(var e:groups.entrySet()){var k=e.getKey().split(":");paths.add(new Path(Long.parseLong(k[0]),k[1],List.copyOf(e.getValue().values())));}
        int count=0, alternatives=0;
        for(Path r:paths){var stops=r.points().stream().filter(q->q.stopId()!=null).toList();if(stops.size()<2)continue;var ts=direct(paths,stops.get(0),stops.get(stops.size()-1));if(ts.stream().noneMatch(t->t.legs().get(0).path().equals(r)))throw new AssertionError("missing direct route");count++;}
        check(count==10,"conserva viajes directos en los diez sentidos originales");
        int queries=0;
        for(Path r:paths)for(Path s:paths)if(r!=s){Point o=r.points().get(r.points().size()/4),d=s.points().get(s.points().size()*3/4);var ts=direct(paths,new Point(o.lat(),o.lng(),null,"o"),new Point(d.lat(),d.lng(),null,"d"));double prev=-1;for(var t:ts){if(t.legs().size()!=1||t.walkTransfer()!=0||t.walkStart()>.5||t.walkEnd()>.5||t.score()<prev||t.legs().get(0).from()>=t.legs().get(0).to())throw new AssertionError("invalid result");prev=t.score();alternatives++;}queries++;}
        check(queries==90 && alternatives>0,"90 pares reales: solo viajes directos, radio y ranking correctos ("+alternatives+" alternativas)");
    }
}
