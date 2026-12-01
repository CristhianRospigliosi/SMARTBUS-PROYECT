package net.smartbus.smt.user;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<Users, Long> {

    @Query("""
        SELECT CASE WHEN COUNT(u) > 0 THEN true ELSE false END
        FROM Users u
        WHERE u.username = :username
    """)
    boolean existsByUsername(@Param("username") String username);

    @Query("""
        SELECT CASE WHEN COUNT(u) > 0 THEN true ELSE false END
        FROM Users u
        WHERE u.email = :email
    """)
    boolean existsByEmail(@Param("email") String email);

    Optional<Users> findByEmail(String username); 
    Optional<Users> findByPersona_DNI(String dni);

}
