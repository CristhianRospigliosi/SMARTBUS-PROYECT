package net.smartbus.smt.routes;

import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Sort;
import java.util.List;
import net.smartbus.smt.empresa.Empresa;

@Repository 
public interface RoutesRepository extends JpaRepository<Routes,Long> {
    List<Routes> findByEmpresa(Empresa empresa, Sort sort);
}
