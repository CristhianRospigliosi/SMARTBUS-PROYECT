package net.smartbus.smt.user;

import net.smartbus.smt.exceptions.DuplicateResourceException;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.crypto.password.PasswordEncoder;

import net.smartbus.smt.dto.RequestLogin;
import net.smartbus.smt.dto.UserResponse;
import net.smartbus.smt.dto.RequestUpdate;
import net.smartbus.smt.dto.NuevoUsuario;
import net.smartbus.smt.dto.UserResponseUpdate;
import net.smartbus.smt.dto.DeleteUserResponse;
import net.smartbus.smt.persona.PersonaRepository;
import net.smartbus.smt.persona.Persona;


@Service 
public class UserService {
    private final UserRepository userRepository;
    private final PersonaRepository personaRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
        UserRepository userRepository,
        PersonaRepository personaRepository,
        PasswordEncoder passwordEncoder){
            this.userRepository = userRepository;
            this.personaRepository = personaRepository;
            this.passwordEncoder = passwordEncoder;
        }
    
    public UserResponse SearchUsers(RequestLogin data)
    {
        
        var user = userRepository.findByEmail(data.getEmail());
        if(user.isEmpty()){ return new UserResponse(0,"1",null,null,null,null,null,null); }
        Users usuario = user.get();

        boolean passwordCorrect = passwordEncoder.matches(data.getPassword(), usuario.getPassword());
        if(!passwordCorrect) { return new UserResponse(0,"2",null,null,null,null,null,null); }
        
        var person = personaRepository.findByDNI(usuario.getPersona().getDNI());
        if(person.isEmpty()) { return new UserResponse(0,"3",null,null,null,null,null,null); }
        Persona persona = person.get();

        return new UserResponse(1, usuario.getUsername(), persona.getDNI(), usuario.getId_usuario(), persona.getNombre(), persona.getApellido(), usuario.getEmail(), persona.getNumero());
    }

    public UserResponseUpdate UpdateUsers(RequestUpdate data){
        var person = personaRepository.findByDNI(data.getId());
        if(person.isEmpty()){return new UserResponseUpdate(1,"no se encontro usuario");}
        Persona persona = person.get();

        var user = userRepository.findByPersona_DNI(persona.getDNI());
        if(user.isEmpty()){ return new UserResponseUpdate(1,"usuario no encontrado");}
        Users usuario = user.get();

        String field = data.getField();
        String value = data.getValue();
        switch(field){
            case "nombre":
                persona.setNombre(value);
                personaRepository.save(persona);
                break;
            case "apellido":
                persona.setApellido(value);
                personaRepository.save(persona);
                break;
            case "numero":
                persona.setNumero(value);
                personaRepository.save(persona);
                break;
            case "email":
                usuario.setEmail(value);
                userRepository.save(usuario);
                break;
            default: 
                throw new IllegalArgumentException("Campo no permitido");
        }

        return new UserResponseUpdate(1,"todo chil");
    }

    public Users SaveUserNew(NuevoUsuario data)
    {
        if(personaRepository.existsByDNI(data.getDni()))
        {
            throw new DuplicateResourceException("El DNI ya esta registrado");
        }
        if(userRepository.existsByEmail(data.getEmail()))
        {
            throw new DuplicateResourceException("El email ya existe");
        }
        if(userRepository.existsByUsername(data.getUsername()))
        {
            throw new DuplicateResourceException("El username ya existe");
        } 

        Persona persona = new Persona();
        persona.setDNI(data.getDni());
        persona.setApellido(data.getApellido());
        persona.setNombre(data.getName());
        persona.setNumero(data.getNumero());
        
        personaRepository.save(persona);

        String passwordHash = passwordEncoder.encode(data.getPassword());

        Users users = new Users();
        users.setUsername(data.getUsername());
        users.setEmail(data.getEmail());
        users.setPassword(passwordHash);
        users.setPersona(persona);

        return userRepository.save(users);

    }

    public DeleteUserResponse userDelete(String data){
        var usuario = userRepository.findByPersona_DNI(data);
        if(usuario.isEmpty()){return new DeleteUserResponse(0);}
        Users user = usuario.get();

        var persona = personaRepository.findByDNI(data);
        if(persona.isEmpty()) {return new DeleteUserResponse(0);}
        Persona person = persona.get();

        userRepository.delete(user);
        personaRepository.delete(person);
        
        return new DeleteUserResponse(1);
    } 
}
