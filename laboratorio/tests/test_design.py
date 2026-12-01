import unittest
from collections import Counter
from experiments import key_at, workloads, dist_workload, route_of, owner, DATASETS, NODES

class DesignTests(unittest.TestCase):
    def test_unique_keys(self):
        for ds in DATASETS:
            vals=[key_at(i,ds) for i in range(1,100001)]
            self.assertEqual(len(set(vals)),len(vals)); self.assertGreater(min(vals),0)
            self.assertNotIn(key_at(100001,ds),set(vals))
    def test_workloads(self):
        for ds in DATASETS:
            a=workloads(10000,ds,50,10)
            self.assertEqual(a,workloads(10000,ds,50,10))
            hits,misses,lo,hi,tail=a; keys={key_at(i,ds) for i in range(1,10001)}
            self.assertTrue(all(x in keys for x in hits)); self.assertTrue(all(x not in keys for x in misses+tail))
            self.assertTrue(all(x<=y and x in keys and y in keys for x,y in zip(lo,hi)))
    def test_skew(self):
        a=workloads(10000,'D3',10000,10)[0]; self.assertGreater(Counter(a).most_common(1)[0][1],1000)
    def test_partitions(self):
        for s in ('ruta','coordenada'):
            counts=Counter(owner(s,i,route_of(i)) for i in range(1,1000001))
            self.assertEqual(set(counts),set(NODES)); self.assertEqual(sum(counts.values()),1000000)
        ids=range(1,1001)
        self.assertEqual(len({owner('ruta',i,route_of(i)) for i in ids}),1)
        self.assertEqual(len({owner('coordenada',i,route_of(i)) for i in ids}),3)
    def test_mix(self):
        for mode in ('normal','sesgada','caida_B'):
            ops=list(dist_workload(1000000,100,mode,1)); self.assertEqual(ops,list(dist_workload(1000000,100,mode,1)))
            self.assertEqual(Counter(x[0] for x in ops),{'punto':35,'ruta':35,'insert':30})
            self.assertEqual(len({x[1] for x in ops if x[0]=='insert'}),30)
            self.assertTrue(all(x[2]==route_of(x[1]) for x in ops))
if __name__=='__main__': unittest.main()
