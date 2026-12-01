package net.smartbus.smt.persona;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository 
public interface PersonaRepository extends JpaRepository<Persona,String>{

        boolean existsByDNI(String DNI);

        Optional<Persona> findByDNI(String DNI); 
}
