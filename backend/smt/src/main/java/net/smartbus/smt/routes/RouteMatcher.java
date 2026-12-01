package net.smartbus.smt.routes;

import java.util.List;

/** Direct trips only: candidate boarding and alighting vertices in travel order. */
public final class RouteMatcher {
    private RouteMatcher() {}
    public record Point(double lat, double lng, boolean stop) {}
    public record Match(int from, int to, double walkStart, double walkEnd, double rideKm) {
        double score() { return walkStart + walkEnd + 0.05 * rideKm; }
    }
    public static double km(double a, double b, double c, double d) {
        double x = Math.toRadians(c-a), y = Math.toRadians(d-b);
        double h = Math.pow(Math.sin(x/2),2) + Math.cos(Math.toRadians(a))*Math.cos(Math.toRadians(c))*Math.pow(Math.sin(y/2),2);
        return 6371 * 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1,h))));
    }
    public static Match find(List<Point> p, double a, double b, double c, double d, double radius, boolean stopsOnly) {
        int n = p.size();
        double[] from = new double[n], to = new double[n], cumulative = new double[n];
        for (int i=0; i<n; i++) {
            Point q = p.get(i);
            from[i]=km(a,b,q.lat,q.lng); to[i]=km(c,d,q.lat,q.lng);
            if(i>0) cumulative[i]=cumulative[i-1]+km(p.get(i-1).lat,p.get(i-1).lng,q.lat,q.lng);
        }
        Match best=null;
        for(int i=0;i<n;i++) {
            if(from[i]>radius || (stopsOnly && !p.get(i).stop)) continue;
            for(int j=i+1;j<n;j++) {
                if(to[j]>radius || (stopsOnly && !p.get(j).stop)) continue;
                Match m=new Match(i,j,from[i],to[j],cumulative[j]-cumulative[i]);
                if(best==null || m.score()<best.score()) best=m;
            }
        }
        return best;
    }
}
