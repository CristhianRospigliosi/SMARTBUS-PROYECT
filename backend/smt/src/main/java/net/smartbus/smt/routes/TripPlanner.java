package net.smartbus.smt.routes;

import java.util.*;

/** Geometry-based itinerary search, direct or one transfer. Distances in km. */
public final class TripPlanner {
    private TripPlanner() {}
    public record Point(double lat, double lng, Integer stopId, String name) {}
    public record Path(long routeId, String direction, List<Point> points) {}
    public record Leg(Path path, int from, int to, double rideKm) {
        public Point board() { return path.points().get(from); }
        public Point alight() { return path.points().get(to); }
    }
    public record Trip(List<Leg> legs, double walkStart, double walkTransfer, double walkEnd) {
        public double rideKm() { return legs.stream().mapToDouble(Leg::rideKm).sum(); }
        public double walkKm() { return walkStart+walkTransfer+walkEnd; }
        // Equivalent walking km, not a travel-time or fare estimate.
        public double score() { return walkKm()+0.18*rideKm()+0.35*(legs.size()-1); }
    }
    public static double km(double a,double b,double c,double d) {
        double x=Math.toRadians(c-a),y=Math.toRadians(d-b);
        double h=Math.pow(Math.sin(x/2),2)+Math.cos(Math.toRadians(a))*Math.cos(Math.toRadians(c))*Math.pow(Math.sin(y/2),2);
        return 6371*2*Math.asin(Math.sqrt(Math.max(0,Math.min(1,h))));
    }
    private static double distance(Point a,Point b) { return km(a.lat,a.lng,b.lat,b.lng); }
    private static boolean stop(Point p) { return p.stopId()!=null; }
    private record Access(Leg leg,double walk) { double score(){return walk+0.18*leg.rideKm();} }
    private static final class Prepared {
        final Path path; final double[] start,end,cum; final Access[] arriving,leaving;
        Prepared(Path path,Point origin,Point destination,double maxWalk) {
            this.path=path; int n=path.points.size();
            start=new double[n]; end=new double[n]; cum=new double[n]; arriving=new Access[n]; leaving=new Access[n];
            for(int i=0;i<n;i++) {
                Point p=path.points.get(i); start[i]=origin.stopId()!=null && !origin.stopId().equals(p.stopId())?Double.POSITIVE_INFINITY:distance(origin,p);
                end[i]=destination.stopId()!=null && !destination.stopId().equals(p.stopId())?Double.POSITIVE_INFINITY:distance(destination,p);
                if(i>0) cum[i]=cum[i-1]+distance(path.points.get(i-1),p);
            }
            // For each possible transfer stop, retain the cheapest feasible access/egress leg.
            for(int i=0;i<n;i++) if(stop(path.points.get(i))) {
                for(int j=i+1;j<n;j++) if(stop(path.points.get(j)) && cum[j]-cum[i]>0.01) {
                    Leg l=leg(i,j);
                    if(start[i]<=maxWalk) {
                        Access a=new Access(l,start[i]);
                        if(arriving[j]==null || a.score()<arriving[j].score()) arriving[j]=a;
                    }
                    if(end[j]<=maxWalk) {
                        Access a=new Access(l,end[j]);
                        if(leaving[i]==null || a.score()<leaving[i].score()) leaving[i]=a;
                    }
                }
            }
        }
        Leg leg(int i,int j){return new Leg(path,i,j,cum[j]-cum[i]);}
    }
    private static Trip better(Trip a,Trip b) { return a==null || b.score()<a.score()?b:a; }
    public static List<Trip> find(List<Path> paths,Point origin,Point destination,double maxWalk,double maxTransfer,boolean transfers) {
        List<Prepared> prepared=paths.stream().filter(p->p.points.size()>1).map(p->new Prepared(p,origin,destination,maxWalk)).toList();
        List<Trip> result=new ArrayList<>();
        // One best stop pair for every line/direction; never traverse a path backwards.
        for(Prepared p:prepared) {
            Trip best=null;
            for(int i=0;i<p.start.length;i++) {
                Access e=p.leaving[i];
                if(e!=null && p.start[i]<=maxWalk) best=better(best,new Trip(List.of(e.leg),p.start[i],0,e.walk));
            }
            if(best!=null) result.add(best);
        }
        if(transfers) for(Prepared a:prepared) for(Prepared b:prepared) {
            if(a.path.routeId()==b.path.routeId()) continue;
            Trip best=null;
            for(Access first:a.arriving) if(first!=null) for(Access second:b.leaving) if(second!=null) {
                double walk=distance(first.leg.alight(),second.leg.board());
                if(walk<=maxTransfer) best=better(best,new Trip(List.of(first.leg,second.leg),first.walk,walk,second.walk));
            }
            if(best!=null) result.add(best);
        }
        result.sort(Comparator.comparingDouble(Trip::score).thenComparingInt(t->t.legs.size())
            .thenComparingDouble(Trip::walkKm));
        return result;
    }
}
